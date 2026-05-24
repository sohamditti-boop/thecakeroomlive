import urllib.request
import re

html = urllib.request.urlopen('https://thecakeroomlive.in/').read().decode('utf-8')
js_files = re.findall(r'src="/(assets/index-[^"]+\.js)"', html)
if js_files:
    js_url = 'https://thecakeroomlive.in/' + js_files[0]
    print(f"Fetching {js_url}")
    js_content = urllib.request.urlopen(js_url).read().decode('utf-8')
    has_jiobase = 'jiobase.com' in js_content
    has_supabase = 'jxukiofahutvydmpfbkp.supabase.co' in js_content
    print(f"Has jiobase.com: {has_jiobase}")
    print(f"Has supabase.co: {has_supabase}")
    
    # Try to extract the Supabase URL actually being used in createClient
    # It might be bundled as the fallback or from env auth
    match = re.search(r'https://[^"]+\.supabase\.co', js_content)
    if match: print("Found URL:", match.group(0))
    match2 = re.search(r'https://[^"]+\.jiobase\.com', js_content)
    if match2: print("Found old URL:", match2.group(0))

else:
    print("No JS file found")
