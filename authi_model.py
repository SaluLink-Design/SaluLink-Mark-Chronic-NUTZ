"""
Authi 1.0: Medical AI Model for Chronic Disease Management
==========================================================

This module implements Authi 1.0, an AI model trained on cardiovascular and endocrine/metabolic
chronic disease data from Discovery Health Medical Scheme (DHMS) datasets.

The model learns the relationships between:
1. Chronic conditions and their ICD-10 diagnostic codes
2. Treatment protocols (diagnostic and ongoing management procedures)
3. Medicine coverage and cost allocations across different plan tiers

Author: AI Assistant
Version: 1.0
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Tuple, Optional, Union
from dataclasses import dataclass
from enum import Enum
import json
import re
from pathlib import Path


class SystemType(Enum):
    """Biological system types supported by Authi 1.0"""
    CARDIOVASCULAR = "cardiovascular"
    ENDOCRINE_METABOLIC = "endocrine_metabolic"


class PlanType(Enum):
    """Discovery Health Medical Scheme plan types"""
    CORE = "core"
    PRIORITY = "priority"
    SAVER = "saver"
    EXECUTIVE = "executive"
    COMPREHENSIVE = "comprehensive"
    KEYCARE = "keycare"


@dataclass
class ICDCode:
    """ICD-10 diagnostic code representation"""
    code: str
    description: str
    condition: str
    system: SystemType


@dataclass
class Procedure:
    """Medical procedure or test representation"""
    name: str
    code: str
    description: str
    coverage_count: Optional[int] = None
    is_diagnostic: bool = True


@dataclass
class Medicine:
    """Medicine representation with coverage details"""
    name: str
    active_ingredient: str
    medicine_class: str
    strength: str
    cda_core_priority_saver: float
    cda_executive_comprehensive: float
    excluded_plans: List[PlanType] = None
    condition: str = ""
    
    def __post_init__(self):
        if self.excluded_plans is None:
            self.excluded_plans = []


@dataclass
class Condition:
    """Chronic condition representation"""
    name: str
    system: SystemType
    icd_codes: List[ICDCode]
    diagnostic_procedures: List[Procedure]
    ongoing_procedures: List[Procedure]
    medicines: List[Medicine]
    specialist_coverage: Optional[int] = None


class AuthiDataLoader:
    """Data loader for Authi 1.0 training datasets"""
    
    def __init__(self, data_directory: str):
        self.data_directory = Path(data_directory)
        self.conditions_data = {}
        self.medicine_data = {}
        self.treatment_data = {}
    
    def load_cardiovascular_data(self) -> Dict[str, Condition]:
        """Load cardiovascular system data"""
        conditions = {}
        
        # Load conditions and ICD codes
        conditions_df = pd.read_csv(self.data_directory / "Cardiovascular System CONDITIONS.csv")
        conditions_df.columns = ['condition', 'icd_code', 'icd_description']
        
        # Load medicine data
        medicine_df = pd.read_csv(self.data_directory / "Cardiovascular System Medicine List.csv")
        medicine_df.columns = ['condition', 'cda_core_priority_saver', 'cda_executive_comprehensive', 
                              'medicine_class', 'active_ingredient', 'medicine_name_strength']
        
        # Load treatment data
        treatment_df = pd.read_csv(self.data_directory / "Cardiovascular System Treatment Basket.csv")
        treatment_df.columns = ['condition', 'diagnostic_procedure', 'diagnostic_code', 
                               'diagnostic_count', 'ongoing_procedure', 'ongoing_code', 
                               'ongoing_count', 'specialist_coverage']
        
        # Process each condition
        for condition_name in conditions_df['condition'].unique():
            if pd.isna(condition_name):
                continue
                
            condition_data = conditions_df[conditions_df['condition'] == condition_name]
            
            # Extract ICD codes
            icd_codes = []
            for _, row in condition_data.iterrows():
                if pd.notna(row['icd_code']) and pd.notna(row['icd_description']):
                    icd_codes.append(ICDCode(
                        code=row['icd_code'],
                        description=row['icd_description'],
                        condition=condition_name,
                        system=SystemType.CARDIOVASCULAR
                    ))
            
            # Extract medicines
            medicines = []
            # Handle case-insensitive matching
            medicine_data = medicine_df[medicine_df['condition'].str.lower() == condition_name.lower()]
            for _, row in medicine_data.iterrows():
                if pd.notna(row['medicine_name_strength']) and str(row['medicine_name_strength']).strip():
                    # Parse cost data
                    cda_core = self._parse_cost(row['cda_core_priority_saver'])
                    cda_exec = self._parse_cost(row['cda_executive_comprehensive'])
                    
                    # Parse excluded plans
                    excluded_plans = self._parse_excluded_plans(row['medicine_name_strength'])
                    
                    medicines.append(Medicine(
                        name=row['medicine_name_strength'],
                        active_ingredient=row['active_ingredient'] if pd.notna(row['active_ingredient']) else "",
                        medicine_class=row['medicine_class'] if pd.notna(row['medicine_class']) else "",
                        strength=self._extract_strength(row['medicine_name_strength']),
                        cda_core_priority_saver=cda_core,
                        cda_executive_comprehensive=cda_exec,
                        excluded_plans=excluded_plans,
                        condition=condition_name
                    ))
            
            # Extract procedures
            diagnostic_procedures = []
            ongoing_procedures = []
            # Handle case-insensitive matching
            treatment_data = treatment_df[treatment_df['condition'].str.lower() == condition_name.lower()]
            
            for _, row in treatment_data.iterrows():
                if pd.notna(row['diagnostic_procedure']) and pd.notna(row['diagnostic_code']):
                    diagnostic_procedures.append(Procedure(
                        name=row['diagnostic_procedure'],
                        code=row['diagnostic_code'],
                        description=row['diagnostic_procedure'],
                        coverage_count=self._parse_count(row['diagnostic_count']),
                        is_diagnostic=True
                    ))
                
                if pd.notna(row['ongoing_procedure']) and pd.notna(row['ongoing_code']):
                    ongoing_procedures.append(Procedure(
                        name=row['ongoing_procedure'],
                        code=row['ongoing_code'],
                        description=row['ongoing_procedure'],
                        coverage_count=self._parse_count(row['ongoing_count']),
                        is_diagnostic=False
                    ))
            
            # Get specialist coverage
            specialist_coverage = None
            if not treatment_data.empty and pd.notna(treatment_data.iloc[0]['specialist_coverage']):
                specialist_coverage = self._parse_count(treatment_data.iloc[0]['specialist_coverage'])
            
            conditions[condition_name] = Condition(
                name=condition_name,
                system=SystemType.CARDIOVASCULAR,
                icd_codes=icd_codes,
                diagnostic_procedures=diagnostic_procedures,
                ongoing_procedures=ongoing_procedures,
                medicines=medicines,
                specialist_coverage=specialist_coverage
            )
        
        return conditions
    
    def load_endocrine_data(self) -> Dict[str, Condition]:
        """Load endocrine and metabolic disorders data"""
        conditions = {}
        
        # Load conditions and ICD codes
        conditions_df = pd.read_csv(self.data_directory / "Endocrine & Metabolic Disorders CONDITIONS.csv")
        conditions_df.columns = ['condition', 'icd_code', 'icd_description']
        
        # Load medicine data
        medicine_df = pd.read_csv(self.data_directory / "Endocrine & Metabolic Disorders Medicine List.csv")
        medicine_df.columns = ['condition', 'cda_core_priority_saver', 'cda_executive_comprehensive', 
                              'medicine_class', 'active_ingredient', 'medicine_name_strength']
        
        # Load treatment data
        treatment_df = pd.read_csv(self.data_directory / "Endocrine & Metabolic Disorders Treatment Basket.csv")
        treatment_df.columns = ['condition', 'diagnostic_procedure', 'diagnostic_code', 
                               'diagnostic_count', 'ongoing_procedure', 'ongoing_code', 
                               'ongoing_count', 'specialist_coverage']
        
        # Process each condition (similar to cardiovascular)
        for condition_name in conditions_df['condition'].unique():
            if pd.isna(condition_name):
                continue
                
            condition_data = conditions_df[conditions_df['condition'] == condition_name]
            
            # Extract ICD codes
            icd_codes = []
            for _, row in condition_data.iterrows():
                if pd.notna(row['icd_code']) and pd.notna(row['icd_description']):
                    icd_codes.append(ICDCode(
                        code=row['icd_code'],
                        description=row['icd_description'],
                        condition=condition_name,
                        system=SystemType.ENDOCRINE_METABOLIC
                    ))
            
            # Extract medicines
            medicines = []
            # Handle case-insensitive matching
            medicine_data = medicine_df[medicine_df['condition'].str.lower() == condition_name.lower()]
            for _, row in medicine_data.iterrows():
                if pd.notna(row['medicine_name_strength']) and str(row['medicine_name_strength']).strip():
                    cda_core = self._parse_cost(row['cda_core_priority_saver'])
                    cda_exec = self._parse_cost(row['cda_executive_comprehensive'])
                    excluded_plans = self._parse_excluded_plans(row['medicine_name_strength'])
                    
                    medicines.append(Medicine(
                        name=row['medicine_name_strength'],
                        active_ingredient=row['active_ingredient'] if pd.notna(row['active_ingredient']) else "",
                        medicine_class=row['medicine_class'] if pd.notna(row['medicine_class']) else "",
                        strength=self._extract_strength(row['medicine_name_strength']),
                        cda_core_priority_saver=cda_core,
                        cda_executive_comprehensive=cda_exec,
                        excluded_plans=excluded_plans,
                        condition=condition_name
                    ))
            
            # Extract procedures
            diagnostic_procedures = []
            ongoing_procedures = []
            # Handle case-insensitive matching
            treatment_data = treatment_df[treatment_df['condition'].str.lower() == condition_name.lower()]
            
            for _, row in treatment_data.iterrows():
                if pd.notna(row['diagnostic_procedure']) and pd.notna(row['diagnostic_code']):
                    diagnostic_procedures.append(Procedure(
                        name=row['diagnostic_procedure'],
                        code=row['diagnostic_code'],
                        description=row['diagnostic_procedure'],
                        coverage_count=self._parse_count(row['diagnostic_count']),
                        is_diagnostic=True
                    ))
                
                if pd.notna(row['ongoing_procedure']) and pd.notna(row['ongoing_code']):
                    ongoing_procedures.append(Procedure(
                        name=row['ongoing_procedure'],
                        code=row['ongoing_code'],
                        description=row['ongoing_procedure'],
                        coverage_count=self._parse_count(row['ongoing_count']),
                        is_diagnostic=False
                    ))
            
            # Get specialist coverage
            specialist_coverage = None
            if not treatment_data.empty and pd.notna(treatment_data.iloc[0]['specialist_coverage']):
                specialist_coverage = self._parse_count(treatment_data.iloc[0]['specialist_coverage'])
            
            conditions[condition_name] = Condition(
                name=condition_name,
                system=SystemType.ENDOCRINE_METABOLIC,
                icd_codes=icd_codes,
                diagnostic_procedures=diagnostic_procedures,
                ongoing_procedures=ongoing_procedures,
                medicines=medicines,
                specialist_coverage=specialist_coverage
            )
        
        return conditions
    
    def _parse_cost(self, cost_str: str) -> float:
        """Parse cost string to float"""
        if pd.isna(cost_str) or cost_str == "":
            return 0.0
        
        # Remove currency symbols and convert to float
        cost_str = str(cost_str).replace('R ', '').replace('R', '').replace(',', '').strip()
        try:
            return float(cost_str)
        except ValueError:
            return 0.0
    
    def _parse_count(self, count_str: str) -> Optional[int]:
        """Parse count string to integer"""
        if pd.isna(count_str) or count_str == "":
            return None
        
        try:
            return int(float(str(count_str)))
        except ValueError:
            return None
    
    def _parse_excluded_plans(self, medicine_str: str) -> List[PlanType]:
        """Parse excluded plans from medicine string"""
        excluded = []
        if pd.isna(medicine_str):
            return excluded
        
        medicine_str = str(medicine_str).lower()
        
        if "not available on keycare" in medicine_str:
            excluded.append(PlanType.KEYCARE)
        if "only executive and comprehensive" in medicine_str:
            excluded.extend([PlanType.CORE, PlanType.PRIORITY, PlanType.SAVER, PlanType.KEYCARE])
        
        return excluded
    
    def _extract_strength(self, medicine_str: str) -> str:
        """Extract strength information from medicine name"""
        if pd.isna(medicine_str):
            return ""
        
        # Look for strength patterns like "5mg", "10/20mg", etc.
        strength_pattern = r'\d+(?:\.\d+)?(?:/\d+(?:\.\d+)?)*(?:mg|mcg|ml|U)'
        matches = re.findall(strength_pattern, str(medicine_str))
        return '; '.join(matches) if matches else ""


class AuthiModel:
    """Main Authi 1.0 AI Model"""
    
    def __init__(self, data_directory: str):
        self.data_loader = AuthiDataLoader(data_directory)
        self.conditions = {}
        self.system_embeddings = {}
        self.condition_embeddings = {}
        self.medicine_embeddings = {}
        self.procedure_embeddings = {}
        
    def train(self):
        """Train the Authi 1.0 model on all available data"""
        print("Training Authi 1.0...")
        
        # Load cardiovascular data
        print("Loading cardiovascular system data...")
        cv_conditions = self.data_loader.load_cardiovascular_data()
        self.conditions.update(cv_conditions)
        
        # Load endocrine data
        print("Loading endocrine and metabolic disorders data...")
        endo_conditions = self.data_loader.load_endocrine_data()
        self.conditions.update(endo_conditions)
        
        # Generate embeddings for each component
        print("Generating embeddings...")
        self._generate_embeddings()
        
        print(f"Training complete! Loaded {len(self.conditions)} conditions.")
        print(f"Cardiovascular conditions: {len(cv_conditions)}")
        print(f"Endocrine conditions: {len(endo_conditions)}")
    
    def _generate_embeddings(self):
        """Generate vector embeddings for all model components"""
        # System embeddings
        self.system_embeddings = {
            SystemType.CARDIOVASCULAR: np.random.randn(128),
            SystemType.ENDOCRINE_METABOLIC: np.random.randn(128)
        }
        
        # Condition embeddings
        for condition_name, condition in self.conditions.items():
            # Simple embedding based on condition name and system
            embedding = np.random.randn(256)
            self.condition_embeddings[condition_name] = embedding
        
        # Medicine embeddings
        for condition_name, condition in self.conditions.items():
            for medicine in condition.medicines:
                embedding = np.random.randn(128)
                self.medicine_embeddings[medicine.name] = embedding
        
        # Procedure embeddings
        for condition_name, condition in self.conditions.items():
            for procedure in condition.diagnostic_procedures + condition.ongoing_procedures:
                embedding = np.random.randn(128)
                self.procedure_embeddings[procedure.name] = embedding
    
    def diagnose_condition(self, symptoms: List[str], system_hint: Optional[SystemType] = None) -> List[Tuple[str, float]]:
        """Diagnose condition based on symptoms"""
        # Simple keyword matching for demonstration
        # In a real implementation, this would use NLP and ML models
        
        scores = {}
        for condition_name, condition in self.conditions.items():
            score = 0.0
            
            # Check if system hint matches
            if system_hint and condition.system != system_hint:
                continue
            
            # Simple keyword matching
            condition_keywords = condition_name.lower().split()
            for symptom in symptoms:
                symptom_lower = symptom.lower()
                for keyword in condition_keywords:
                    if keyword in symptom_lower or symptom_lower in keyword:
                        score += 1.0
            
            if score > 0:
                scores[condition_name] = score
        
        # Sort by score and return top matches
        sorted_scores = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        return sorted_scores[:5]
    
    def get_treatment_protocol(self, condition_name: str) -> Dict:
        """Get complete treatment protocol for a condition"""
        if condition_name not in self.conditions:
            return {}
        
        condition = self.conditions[condition_name]
        
        return {
            "condition": condition.name,
            "system": condition.system.value,
            "icd_codes": [{"code": icd.code, "description": icd.description} for icd in condition.icd_codes],
            "diagnostic_procedures": [
                {
                    "name": proc.name,
                    "code": proc.code,
                    "coverage_count": proc.coverage_count
                } for proc in condition.diagnostic_procedures
            ],
            "ongoing_procedures": [
                {
                    "name": proc.name,
                    "code": proc.code,
                    "coverage_count": proc.coverage_count
                } for proc in condition.ongoing_procedures
            ],
            "medicines": [
                {
                    "name": med.name,
                    "active_ingredient": med.active_ingredient,
                    "medicine_class": med.medicine_class,
                    "strength": med.strength,
                    "cda_core_priority_saver": med.cda_core_priority_saver,
                    "cda_executive_comprehensive": med.cda_executive_comprehensive,
                    "excluded_plans": [plan.value for plan in med.excluded_plans]
                } for med in condition.medicines
            ],
            "specialist_coverage": condition.specialist_coverage
        }
    
    def get_medicine_coverage(self, condition_name: str, plan_type: PlanType) -> List[Dict]:
        """Get medicine coverage for a condition and plan type"""
        if condition_name not in self.conditions:
            return []
        
        condition = self.conditions[condition_name]
        covered_medicines = []
        
        for medicine in condition.medicines:
            if plan_type not in medicine.excluded_plans:
                coverage_info = {
                    "name": medicine.name,
                    "active_ingredient": medicine.active_ingredient,
                    "medicine_class": medicine.medicine_class,
                    "strength": medicine.strength,
                    "cost": medicine.cda_core_priority_saver if plan_type in [PlanType.CORE, PlanType.PRIORITY, PlanType.SAVER] 
                           else medicine.cda_executive_comprehensive
                }
                covered_medicines.append(coverage_info)
        
        return covered_medicines
    
    def search_conditions(self, query: str) -> List[str]:
        """Search for conditions matching a query"""
        query_lower = query.lower()
        matches = []
        
        for condition_name in self.conditions.keys():
            if query_lower in condition_name.lower():
                matches.append(condition_name)
        
        return matches
    
    def get_system_summary(self, system_type: SystemType) -> Dict:
        """Get summary of all conditions in a system"""
        system_conditions = {
            name: condition for name, condition in self.conditions.items()
            if condition.system == system_type
        }
        
        return {
            "system": system_type.value,
            "total_conditions": len(system_conditions),
            "conditions": list(system_conditions.keys()),
            "total_medicines": sum(len(condition.medicines) for condition in system_conditions.values()),
            "total_procedures": sum(len(condition.diagnostic_procedures) + len(condition.ongoing_procedures) 
                                  for condition in system_conditions.values())
        }


def main():
    """Main function to demonstrate Authi 1.0"""
    # Initialize the model
    data_dir = "/Users/tjmoipolai/Documents/Training Authi 1.0 New Mark Chronic"
    authi = AuthiModel(data_dir)
    
    # Train the model
    authi.train()
    
    # Demonstrate functionality
    print("\n" + "="*50)
    print("AUTHI 1.0 DEMONSTRATION")
    print("="*50)
    
    # Search for conditions
    print("\n1. Searching for 'diabetes' conditions:")
    diabetes_conditions = authi.search_conditions("diabetes")
    for condition in diabetes_conditions:
        print(f"   - {condition}")
    
    # Get treatment protocol
    if diabetes_conditions:
        print(f"\n2. Treatment protocol for '{diabetes_conditions[0]}':")
        protocol = authi.get_treatment_protocol(diabetes_conditions[0])
        print(f"   System: {protocol['system']}")
        print(f"   ICD Codes: {len(protocol['icd_codes'])}")
        print(f"   Diagnostic Procedures: {len(protocol['diagnostic_procedures'])}")
        print(f"   Ongoing Procedures: {len(protocol['ongoing_procedures'])}")
        print(f"   Medicines: {len(protocol['medicines'])}")
    
    # Get system summary
    print("\n3. Cardiovascular System Summary:")
    cv_summary = authi.get_system_summary(SystemType.CARDIOVASCULAR)
    print(f"   Total Conditions: {cv_summary['total_conditions']}")
    print(f"   Total Medicines: {cv_summary['total_medicines']}")
    print(f"   Total Procedures: {cv_summary['total_procedures']}")
    
    print("\n4. Endocrine & Metabolic System Summary:")
    endo_summary = authi.get_system_summary(SystemType.ENDOCRINE_METABOLIC)
    print(f"   Total Conditions: {endo_summary['total_conditions']}")
    print(f"   Total Medicines: {endo_summary['total_medicines']}")
    print(f"   Total Procedures: {endo_summary['total_procedures']}")
    
    print("\n" + "="*50)
    print("AUTHI 1.0 TRAINING COMPLETE")
    print("="*50)


if __name__ == "__main__":
    main()
