import os
import zcatalyst_sdk
import logging

def get_catalyst_app():
    try:
        app = zcatalyst_sdk.initialize()
        return app
    except Exception as e:
        return None

def upload_case_file(case_id: str, content: str):
    """
    Upload a text file to Catalyst Stratus (File Store)
    """
    app = get_catalyst_app()
    if app:
        try:
            # We assume a Folder ID 'CaseEvidence' exists
            filestore = app.filestore()
            folder = filestore.folder('CaseEvidence')
            
            temp_path = f"{case_id}.txt"
            with open(temp_path, "w", encoding="utf-8") as f:
                f.write(content)
                
            with open(temp_path, "rb") as f:
                folder.upload_file(f)
                
            if os.path.exists(temp_path):
                os.remove(temp_path)
                
            logging.info(f"Successfully uploaded {case_id}.txt to Catalyst Stratus.")
            return True
        except Exception as e:
            logging.error(f"Error uploading to Catalyst Stratus: {e}")
            pass
            
    # Fallback to local disk storage
        
    txt_path = os.path.join(os.path.dirname(__file__), "custom_data", f"{case_id}.txt")
    with open(txt_path, "w", encoding="utf-8") as f:
        f.write(content)
    logging.info(f"Saved {case_id}.txt to local disk fallback.")
    return True
