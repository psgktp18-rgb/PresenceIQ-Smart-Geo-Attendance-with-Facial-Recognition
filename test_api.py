import requests
import urllib3
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

try:
    r = requests.get('https://127.0.0.1:5000/Location', verify=False)
    print(f'Status Code: {r.status_code}')
    print('Data received from server:')
    for loc in r.json():
        print(f" - {loc['name']} ({loc['latitude']}, {loc['longitude']})")
except Exception as e:
    print(f'ERROR: Could not reach the server. {e}')
