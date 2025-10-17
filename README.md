# SaluLink Chronic Treatment App

A comprehensive PMB-compliant chronic condition documentation and treatment management system that integrates ClinicalBERT for medical text analysis and Authi 1.0 for compliance logic.

## Features

- **Clinical Notes Analysis**: AI-powered analysis of patient clinical notes using ClinicalBERT
- **ICD-10 Code Mapping**: Automatic identification and selection of appropriate diagnostic codes
- **Treatment Basket Management**: PMB-compliant diagnostic and ongoing management procedures
- **Medicine Coverage**: Plan-specific medication coverage and cost calculations
- **Evidence Upload**: Secure document upload for supporting evidence
- **PDF Export**: Generate complete PMB-compliant claim documents
- **Case Management**: Save, view, and manage chronic condition cases

## System Architecture

### Frontend (React/Next.js)

- Modern React application with TypeScript
- Tailwind CSS for styling
- Context API for state management
- File upload with drag-and-drop support
- PDF generation and export

### Backend (Flask)

- RESTful API with Flask
- Integration with existing Authi 1.0 system
- File upload handling
- PDF generation with ReportLab
- CORS support for frontend communication

### AI Components

- **ClinicalBERT**: Medical text analysis and condition extraction
- **Authi 1.0**: Compliance logic, ICD-10 mapping, and treatment protocols

## Supported Conditions

### Cardiovascular System

- Cardiac Failure
- Cardiomyopathy
- Coronary Artery Disease
- Dysrhythmias
- Haemophilia
- Hyperlipidaemia
- Hypertension

### Endocrine & Metabolic Disorders

- Addison's Disease
- Diabetes Insipidus
- Diabetes Mellitus Type 1
- Diabetes Mellitus Type 2
- Hypothyroidism

## Installation

### Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- Git

### Frontend Setup

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Backend Setup

1. Create a virtual environment:

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install Python dependencies:

```bash
pip install -r requirements.txt
```

3. Start the Flask server:

```bash
python app.py
```

The backend API will be available at `http://localhost:5000`

## Usage

### Creating a New Case

1. **Clinical Notes**: Enter or paste patient clinical notes
2. **Analysis**: Click "Analyze Note" to process with ClinicalBERT + Authi 1.0
3. **ICD Codes**: Select appropriate diagnostic codes from suggestions
4. **Treatments**: Choose diagnostic and ongoing management procedures
5. **Medicines**: Select medications with plan-specific coverage
6. **Evidence**: Upload supporting documentation
7. **Export**: Generate PMB-compliant PDF claim document

### Plan Types Supported

- Core
- Priority
- Saver
- Executive
- Comprehensive
- KeyCare

## API Endpoints

- `POST /api/analyze` - Analyze clinical notes
- `POST /api/upload-evidence` - Upload evidence files
- `POST /api/save-case` - Save case data
- `POST /api/export-pdf` - Export case as PDF
- `GET /api/cases` - Retrieve all cases
- `GET /api/health` - Health check

## Data Structure

The application uses the existing CSV datasets:

- `Cardiovascular System CONDITIONS.csv`
- `Cardiovascular System Medicine List.csv`
- `Cardiovascular System Treatment Basket.csv`
- `Endocrine & Metabolic Disorders CONDITIONS.csv`
- `Endocrine & Metabolic Disorders Medicine List.csv`
- `Endocrine & Metabolic Disorders Treatment Basket.csv`

## Development

### Project Structure

```
salulink-chronic-app/
├── app/                    # Next.js app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
├── contexts/              # React contexts
├── types/                 # TypeScript type definitions
├── app.py                 # Flask backend
├── authi_inference.py     # Authi inference engine
├── authi_model.py         # Authi data models
└── *.csv                  # Dataset files
```

### Key Components

- `AuthiContext`: Global state management
- `NewCaseView`: Main workflow interface
- `ClinicalNotesInput`: Text analysis input
- `ICDCodeSelector`: Diagnostic code selection
- `TreatmentSelector`: Procedure selection
- `MedicineSelector`: Medication management
- `EvidenceUpload`: File upload interface
- `ExportSection`: PDF generation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is proprietary software for SaluLink medical applications.

## Support

For technical support or questions, please contact the development team.
