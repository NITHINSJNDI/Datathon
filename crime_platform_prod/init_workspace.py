import os
import sys
import subprocess
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")

def check_dependency(command, name):
    try:
        subprocess.run(command, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        logging.info(f"{name} is installed and available in PATH.")
    except Exception:
        logging.warning(f"{name} is not available in PATH. Please install to proceed fully.")

def check_csv_permissions():
    target_files = [
        "../CRIME_REVIEW_FOR_THE_MONTH_OF_SEPTEMBER_2025_0.csv",
        "../CRIME_REVIEW_FOR_THE_MONTH_OF_OCTOBER_2025_1.csv",
        "../CRIME_REVIEW_FOR_THE_MONTH_OF_NOVEMBER_2025_2.csv",
        "../CRIME_REVIEW_FOR_THE_MONTH_OF_DECEMBER_2025_9.csv"
    ]
    all_ok = True
    for file in target_files:
        if os.path.exists(file):
            if os.access(file, os.R_OK):
                logging.info(f"Read access OK: {file}")
            else:
                logging.error(f"Read permission denied: {file}")
                all_ok = False
        else:
            logging.warning(f"File missing: {file}. The analytics engine relies on these datasets.")
            all_ok = False
    return all_ok

def pull_docker_images():
    logging.info("Initiating background image pull for required services...")
    try:
        # Run docker-compose pull if docker is installed
        subprocess.run(["docker-compose", "pull"], check=False)
    except Exception as e:
        logging.error(f"Docker pull sequence failed (Docker may not be running natively): {e}")

if __name__ == "__main__":
    print("-" * 50)
    print("🚀 BOOTSTRAPPING CRIME PLATFORM ENVIRONMENT")
    print("-" * 50)
    
    check_dependency(["python", "--version"], "Python 3")
    check_dependency(["node", "--version"], "Node.js")
    check_dependency(["docker", "--version"], "Docker Engine")
    check_dependency(["docker-compose", "--version"], "Docker Compose")
    
    check_csv_permissions()
    pull_docker_images()
    
    print("-" * 50)
    print("Initialization sequence completed.")
    print("Reference README.md for deployment protocols.")
