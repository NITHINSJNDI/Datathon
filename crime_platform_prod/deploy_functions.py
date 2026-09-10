import subprocess
import sys

def deploy_project():
    print("Deploying Catalyst project...")
    # Using the generated CLI token for headless authentication
    token = "m_1004.05c4248699335855fce39e7ea50b5501.1f9e535ce3dcafd841c703622fff7e83"
    command = f"catalyst deploy --token {token}"
    result = subprocess.run(command, shell=True)
    if result.returncode != 0:
        print("Deployment failed.")
        sys.exit(result.returncode)
    print("Deployment successful.")

if __name__ == "__main__":
    deploy_project()
