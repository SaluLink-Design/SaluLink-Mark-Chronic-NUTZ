from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import pandas as pd
import json
import os
from datetime import datetime
from typing import Dict, List, Any
import uuid
from werkzeug.utils import secure_filename
import logging

# Import our existing Authi modules
from authi_inference import AuthiInferenceEngine
from authi_model import AuthiDataLoader, SystemType, PlanType

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Authi system
DATA_DIR = os.path.dirname(os.path.abspath(__file__))
authi_engine = AuthiInferenceEngine(DATA_DIR)

# Load the model
try:
    authi_engine.load_model()
    logger.info("Authi 1.0 model loaded successfully")
except Exception as e:
    logger.error(f"Failed to load Authi model: {e}")

# Configure file uploads
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'pdf', 'doc', 'docx'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 10 * 1024 * 1024  # 10MB max file size

# Ensure upload directory exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/api/analyze', methods=['POST'])
def analyze_clinical_notes():
    """Analyze clinical notes using ClinicalBERT + Authi 1.0"""
    try:
        data = request.get_json()
        notes = data.get('notes', '')
        
        if not notes.strip():
            return jsonify({'error': 'No notes provided'}), 400
        
        # Use Authi to analyze the notes
        results = authi_engine.diagnose_from_symptoms([notes])
        
        # Convert to expected format
        analysis_results = []
        for result in results:
            condition_name = result['condition']
            confidence = result['confidence']
            
            # Get ICD codes for this condition
            icd_codes = []
            if condition_name in authi_engine.model.conditions:
                condition = authi_engine.model.conditions[condition_name]
                icd_codes = [
                    {
                        'code': icd.code,
                        'description': icd.description,
                        'condition': icd.condition,
                        'system': icd.system.value
                    }
                    for icd in condition.icd_codes
                ]
            
            # Get treatment baskets
            treatment_protocol = authi_engine.get_treatment_protocol(condition_name)
            
            analysis_results.append({
                'condition': condition_name,
                'confidence': confidence,
                'icd_codes': icd_codes,
                'suggested_treatments': {
                    'diagnostic': treatment_protocol.get('diagnostic_procedures', []),
                    'ongoing_management': treatment_protocol.get('ongoing_procedures', [])
                }
            })
        
        return jsonify(analysis_results)
        
    except Exception as e:
        logger.error(f"Analysis error: {e}")
        return jsonify({'error': 'Analysis failed'}), 500

@app.route('/api/upload-evidence', methods=['POST'])
def upload_evidence():
    """Upload evidence file for a procedure"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400
        
        file = request.files['file']
        procedure_id = request.form.get('procedureId')
        
        if not procedure_id:
            return jsonify({'error': 'No procedure ID provided'}), 400
        
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if file and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            # Add timestamp to avoid conflicts
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f"{timestamp}_{filename}"
            
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            
            # Create evidence file record
            evidence_file = {
                'id': str(uuid.uuid4()),
                'name': file.filename,
                'type': file.content_type,
                'size': os.path.getsize(filepath),
                'url': f"/uploads/{filename}",
                'procedure_id': procedure_id,
                'uploaded_at': datetime.now().isoformat()
            }
            
            return jsonify(evidence_file)
        
        return jsonify({'error': 'Invalid file type'}), 400
        
    except Exception as e:
        logger.error(f"Upload error: {e}")
        return jsonify({'error': 'Upload failed'}), 500

@app.route('/api/save-case', methods=['POST'])
def save_case():
    """Save a case to the database"""
    try:
        case_data = request.get_json()
        
        # Add timestamps
        case_data['created_at'] = datetime.now().isoformat()
        case_data['updated_at'] = datetime.now().isoformat()
        
        # Generate ID if not provided
        if 'id' not in case_data:
            case_data['id'] = f"case-{int(datetime.now().timestamp())}"
        
        # Save to file (in production, this would be a database)
        cases_dir = 'cases'
        os.makedirs(cases_dir, exist_ok=True)
        
        case_file = os.path.join(cases_dir, f"{case_data['id']}.json")
        with open(case_file, 'w') as f:
            json.dump(case_data, f, indent=2)
        
        logger.info(f"Case saved: {case_data['id']}")
        return jsonify({'success': True, 'case_id': case_data['id']})
        
    except Exception as e:
        logger.error(f"Save error: {e}")
        return jsonify({'error': 'Save failed'}), 500

@app.route('/api/export-pdf', methods=['POST'])
def export_pdf():
    """Export case as PDF"""
    try:
        case_data = request.get_json()
        
        # Generate PDF (simplified version)
        from reportlab.lib.pagesizes import letter
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
        from reportlab.lib.styles import getSampleStyleSheet
        from reportlab.lib.units import inch
        
        # Create PDF
        filename = f"PMB-Claim-{int(datetime.now().timestamp())}.pdf"
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        
        doc = SimpleDocTemplate(filepath, pagesize=letter)
        styles = getSampleStyleSheet()
        story = []
        
        # Title
        title = Paragraph("PMB-Compliant Chronic Condition Claim", styles['Title'])
        story.append(title)
        story.append(Spacer(1, 12))
        
        # Case Information
        story.append(Paragraph("Case Information", styles['Heading2']))
        story.append(Paragraph(f"Case ID: {case_data.get('case', {}).get('id', 'N/A')}", styles['Normal']))
        story.append(Paragraph(f"Plan Type: {case_data.get('planType', 'N/A')}", styles['Normal']))
        story.append(Spacer(1, 12))
        
        # ICD Codes
        story.append(Paragraph("Selected ICD-10 Codes", styles['Heading2']))
        for code in case_data.get('selectedICDCodes', []):
            story.append(Paragraph(f"{code['code']}: {code['description']}", styles['Normal']))
        story.append(Spacer(1, 12))
        
        # Procedures
        story.append(Paragraph("Selected Procedures", styles['Heading2']))
        story.append(Paragraph("Diagnostic Procedures:", styles['Heading3']))
        for proc in case_data.get('selectedDiagnosticProcedures', []):
            story.append(Paragraph(f"- {proc['name']} ({proc['code']})", styles['Normal']))
        
        story.append(Paragraph("Ongoing Management Procedures:", styles['Heading3']))
        for proc in case_data.get('selectedOngoingProcedures', []):
            story.append(Paragraph(f"- {proc['name']} ({proc['code']})", styles['Normal']))
        story.append(Spacer(1, 12))
        
        # Medicines
        story.append(Paragraph("Selected Medicines", styles['Heading2']))
        for med in case_data.get('selectedMedicines', []):
            story.append(Paragraph(f"- {med['name']} ({med['strength']})", styles['Normal']))
        story.append(Spacer(1, 12))
        
        # Evidence Files
        story.append(Paragraph("Evidence Files", styles['Heading2']))
        for evidence in case_data.get('evidenceFiles', []):
            story.append(Paragraph(f"- {evidence['name']}", styles['Normal']))
        
        doc.build(story)
        
        return send_file(filepath, as_attachment=True, download_name=filename)
        
    except Exception as e:
        logger.error(f"PDF export error: {e}")
        return jsonify({'error': 'PDF export failed'}), 500

@app.route('/api/cases', methods=['GET'])
def get_cases():
    """Get all cases"""
    try:
        cases_dir = 'cases'
        cases = []
        
        if os.path.exists(cases_dir):
            for filename in os.listdir(cases_dir):
                if filename.endswith('.json'):
                    filepath = os.path.join(cases_dir, filename)
                    with open(filepath, 'r') as f:
                        case_data = json.load(f)
                        cases.append(case_data)
        
        # Sort by creation date (newest first)
        cases.sort(key=lambda x: x.get('created_at', ''), reverse=True)
        
        return jsonify(cases)
        
    except Exception as e:
        logger.error(f"Get cases error: {e}")
        return jsonify({'error': 'Failed to load cases'}), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'authi_loaded': authi_engine.is_loaded,
        'timestamp': datetime.now().isoformat()
    })

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
