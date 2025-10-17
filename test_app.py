#!/usr/bin/env python3

"""
Test script for SaluLink Chronic App
Tests the main API endpoints to ensure everything is working correctly
"""

import requests
import json
import time
import os
from datetime import datetime

# Configuration
BACKEND_URL = "http://localhost:5000"
FRONTEND_URL = "http://localhost:3000"

def test_health_check():
    """Test the health check endpoint"""
    print("🔍 Testing health check...")
    try:
        response = requests.get(f"{BACKEND_URL}/api/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Health check passed: {data['status']}")
            print(f"   Authi loaded: {data['authi_loaded']}")
            return True
        else:
            print(f"❌ Health check failed: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Health check failed: {e}")
        return False

def test_analyze_endpoint():
    """Test the clinical notes analysis endpoint"""
    print("🔍 Testing clinical notes analysis...")
    
    test_notes = """
    Patient presents with chest pain, shortness of breath, and fatigue. 
    History of hypertension and diabetes. ECG shows ST elevation. 
    Troponin levels elevated. Patient has been experiencing these symptoms 
    for the past week with worsening at night.
    """
    
    try:
        response = requests.post(
            f"{BACKEND_URL}/api/analyze",
            json={"notes": test_notes},
            timeout=10
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Analysis completed successfully")
            print(f"   Found {len(data)} potential conditions")
            
            for i, result in enumerate(data):
                print(f"   {i+1}. {result['condition']} ({result['confidence']:.2f} confidence)")
                print(f"      ICD codes: {len(result['icd_codes'])}")
                print(f"      Diagnostic procedures: {len(result['suggested_treatments']['diagnostic'])}")
                print(f"      Ongoing procedures: {len(result['suggested_treatments']['ongoing_management'])}")
            
            return True
        else:
            print(f"❌ Analysis failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Analysis failed: {e}")
        return False

def test_save_case():
    """Test saving a case"""
    print("🔍 Testing case save...")
    
    test_case = {
        "patient_notes": "Test patient with cardiac failure",
        "conditions": [],
        "selected_icd_codes": [
            {
                "code": "I50.0",
                "description": "Congestive heart failure",
                "condition": "Cardiac Failure",
                "system": "cardiovascular"
            }
        ],
        "selected_treatments": {
            "diagnostic": [],
            "ongoing": []
        },
        "selected_medicines": [],
        "evidence_files": [],
        "plan_type": "core",
        "status": "draft"
    }
    
    try:
        response = requests.post(
            f"{BACKEND_URL}/api/save-case",
            json=test_case,
            timeout=5
        )
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Case saved successfully: {data['case_id']}")
            return True
        else:
            print(f"❌ Case save failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Case save failed: {e}")
        return False

def test_get_cases():
    """Test retrieving cases"""
    print("🔍 Testing get cases...")
    
    try:
        response = requests.get(f"{BACKEND_URL}/api/cases", timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Retrieved {len(data)} cases")
            return True
        else:
            print(f"❌ Get cases failed: {response.status_code}")
            return False
            
    except requests.exceptions.RequestException as e:
        print(f"❌ Get cases failed: {e}")
        return False

def test_frontend_access():
    """Test if frontend is accessible"""
    print("🔍 Testing frontend access...")
    
    try:
        response = requests.get(FRONTEND_URL, timeout=5)
        if response.status_code == 200:
            print("✅ Frontend is accessible")
            return True
        else:
            print(f"❌ Frontend not accessible: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"❌ Frontend not accessible: {e}")
        return False

def main():
    """Run all tests"""
    print("🏥 SaluLink Chronic App Test Suite")
    print("===================================")
    print(f"Testing at {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print()
    
    tests = [
        ("Health Check", test_health_check),
        ("Clinical Analysis", test_analyze_endpoint),
        ("Save Case", test_save_case),
        ("Get Cases", test_get_cases),
        ("Frontend Access", test_frontend_access),
    ]
    
    passed = 0
    total = len(tests)
    
    for test_name, test_func in tests:
        print(f"\n--- {test_name} ---")
        if test_func():
            passed += 1
        time.sleep(1)  # Brief pause between tests
    
    print(f"\n📊 Test Results: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 All tests passed! The application is working correctly.")
        return 0
    else:
        print("⚠️  Some tests failed. Please check the application setup.")
        return 1

if __name__ == "__main__":
    exit(main())
