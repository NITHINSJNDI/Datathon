import glob
import re
import logging

class DataIngestor:
    def __init__(self, file_pattern="../../CRIME_REVIEW*.csv"):
        self.file_pattern = file_pattern
        self.df = None

    def _build_pipeline(self):
        return None
