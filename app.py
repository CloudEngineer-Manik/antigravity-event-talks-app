import os
import re
import urllib.request
import xml.etree.ElementTree as ET
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"

def clean_html_to_text(html_content):
    """Converts HTML content to clean, plain text for tweet text generation."""
    if not html_content:
        return ""
    # Replace some tags with spaces to keep formatting sensible
    text = html_content.replace("<p>", " ").replace("</p>", " ").replace("<br>", " ").replace("<br/>", " ")
    text = text.replace("<li>", " • ").replace("</li>", " ")
    # Remove all other HTML tags
    text = re.sub('<[^<]+?>', '', text)
    # Collapse multiple whitespaces and newlines
    text = re.sub(r'\s+', ' ', text).strip()
    return text

def parse_release_notes(feed_xml):
    """Parses BigQuery release notes from the XML Atom feed."""
    try:
        root = ET.fromstring(feed_xml)
    except Exception as e:
        print("Error parsing XML:", e)
        return []

    ns = {'atom': 'http://www.w3.org/2005/Atom'}
    entries = root.findall('atom:entry', ns)
    
    parsed_updates = []
    
    for entry in entries:
        # Date is usually the title, e.g. "June 17, 2026"
        title_elem = entry.find('atom:title', ns)
        date_str = title_elem.text.strip() if title_elem is not None else "Unknown Date"
        
        # Link or ID
        id_elem = entry.find('atom:id', ns)
        entry_id = id_elem.text.strip() if id_elem is not None else "unknown_id"
        
        # Updated timestamp
        updated_elem = entry.find('atom:updated', ns)
        updated_str = updated_elem.text.strip() if updated_elem is not None else ""
        
        # HTML Content
        content_elem = entry.find('atom:content', ns)
        content_html = content_elem.text if content_elem is not None else ""
        
        if not content_html:
            continue
            
        # Split daily entries into individual updates by H3 tags
        # E.g. <h3>Feature</h3> <p>...</p> <h3>Fix</h3> <p>...</p>
        parts = content_html.split('<h3>')
        update_idx = 0
        
        for part in parts:
            if not part.strip():
                continue
                
            if '</h3>' in part:
                update_type, body_html = part.split('</h3>', 1)
                update_type = update_type.strip()
                body_html = body_html.strip()
            else:
                update_type = "Update"
                body_html = part.strip()
            
            # Clean text for search index and tweeting
            clean_text = clean_html_to_text(body_html)
            
            # Form clean sub-update ID
            safe_type = re.sub(r'[^a-zA-Z0-9]', '_', update_type.lower())
            sub_id = f"{entry_id.split('#')[-1]}_{safe_type}_{update_idx}"
            
            parsed_updates.append({
                "id": sub_id,
                "date": date_str,
                "timestamp": updated_str,
                "type": update_type,
                "body_html": body_html,
                "text_summary": clean_text
            })
            update_idx += 1
            
    return parsed_updates

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/release-notes')
def get_release_notes():
    try:
        headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}
        req = urllib.request.Request(FEED_URL, headers=headers)
        with urllib.request.urlopen(req, timeout=10) as response:
            xml_data = response.read()
        
        updates = parse_release_notes(xml_data)
        return jsonify({
            "status": "success",
            "count": len(updates),
            "updates": updates
        })
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
