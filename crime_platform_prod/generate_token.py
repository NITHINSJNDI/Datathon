import requests
import sys

# Replace this with your new grant token from the Zoho API Console
GRANT_TOKEN = "YOUR_NEW_GRANT_TOKEN" 

CLIENT_ID = "1000.TXTD1V8TK2STBP3MIFF18OKS8GRV6M"
CLIENT_SECRET = "c20781f322cfba6ed7c9e6ac540c93979fb7dde588"
ACCOUNTS_URL = "https://accounts.zoho.in" # Using .in based on your device verification link

def generate_tokens(grant_token):
    print(f"Exchanging Grant Token for Access/Refresh Tokens...")
    url = f"{ACCOUNTS_URL}/oauth/v2/token"
    
    payload = {
        "grant_type": "authorization_code",
        "client_id": CLIENT_ID,
        "client_secret": CLIENT_SECRET,
        "code": grant_token,
        # redirect_uri is optional depending on how the self-client was created, 
        # but if you registered one, uncomment and add it below:
        # "redirect_uri": "http://localhost:8000"
    }
    
    response = requests.post(url, data=payload)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
    
    if response.status_code == 200:
        print("\n✅ Success! Please update your .env file with the 'refresh_token' from the response above.")
    else:
        print("\n❌ Failed. If it says 'invalid_code', your grant token has expired (they only last 1 minute!). Generate a new one and run this again.")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        GRANT_TOKEN = sys.argv[1]
    
    if GRANT_TOKEN == "YOUR_NEW_GRANT_TOKEN":
        print("Please edit the script or pass the new grant token as an argument: python generate_token.py <GRANT_TOKEN>")
    else:
        generate_tokens(GRANT_TOKEN)
