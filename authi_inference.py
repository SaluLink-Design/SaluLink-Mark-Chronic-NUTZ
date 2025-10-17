"""
Authi 1.0 Inference System
===========================

This module implements the inference system for Authi 1.0, providing:
- Real-time condition diagnosis
- Treatment protocol recommendations
- Medicine coverage queries
- Plan-specific benefit calculations

Author: AI Assistant
Version: 1.0
"""

import numpy as np
import pandas as pd
from typing import Dict, List, Tuple, Optional, Any
import json
from pathlib import Path
import pickle
from dataclasses import asdict

from authi_model import AuthiModel, SystemType, PlanType, Condition, Medicine, Procedure
from authi_training import AuthiTrainer


class AuthiInferenceEngine:
    """Main inference engine for Authi 1.0"""
    
    def __init__(self, data_directory: str):
        self.data_directory = Path(data_directory)
        self.model = None
        self.trained_models = {}
        self.feature_engineer = None
        self.performance_metrics = {}
        self.is_loaded = False
        
    def load_model(self):
        """Load trained Authi 1.0 model"""
        if self.is_loaded:
            return
        
        # Try to load trained models first
        models_dir = self.data_directory / "trained_models"
        if models_dir.exists():
            trainer = AuthiTrainer(str(self.data_directory))
            trainer.load_models()
            
            self.model = trainer.model
            self.trained_models = trainer.trained_models
            self.feature_engineer = trainer.feature_engineer
            self.performance_metrics = trainer.performance_metrics
        else:
            # Fallback: train the model directly
            self.model = AuthiModel(str(self.data_directory))
            self.model.train()
            self.trained_models = {}
            self.feature_engineer = None
            self.performance_metrics = {}
        
        self.is_loaded = True
        print("Authi 1.0 model loaded successfully!")
    
    def diagnose_from_symptoms(self, symptoms: List[str], system_hint: Optional[str] = None) -> List[Dict]:
        """Diagnose condition from symptoms using trained models"""
        if not self.is_loaded:
            self.load_model()
        
        # Convert system hint to SystemType
        system_type = None
        if system_hint:
            if system_hint.lower() in ['cardiovascular', 'cardiac', 'heart']:
                system_type = SystemType.CARDIOVASCULAR
            elif system_hint.lower() in ['endocrine', 'metabolic', 'diabetes']:
                system_type = SystemType.ENDOCRINE_METABOLIC
        
        # Use simple keyword matching for demonstration
        # In production, this would use NLP models
        scores = {}
        for condition_name, condition in self.model.conditions.items():
            if system_type and condition.system != system_type:
                continue
            
            score = 0.0
            condition_keywords = condition_name.lower().split()
            
            for symptom in symptoms:
                symptom_lower = symptom.lower()
                for keyword in condition_keywords:
                    if keyword in symptom_lower or symptom_lower in keyword:
                        score += 1.0
                
                # Also check ICD descriptions
                for icd in condition.icd_codes:
                    if symptom.lower() in icd.description.lower():
                        score += 0.5
            
            # If no direct matches, provide some basic matches for demonstration
            if score == 0 and len(symptoms) > 0:
                # Basic symptom-to-condition mapping for demonstration
                symptom_mappings = {
                    'chest pain': ['cardiac failure', 'hypertension', 'coronary artery disease'],
                    'shortness of breath': ['cardiac failure', 'hypertension'],
                    'fatigue': ['cardiac failure', 'hypertension', 'diabetes mellitus type 1', 'diabetes mellitus type 2'],
                    'high blood pressure': ['hypertension'],
                    'diabetes': ['diabetes mellitus type 1', 'diabetes mellitus type 2'],
                    'heart': ['cardiac failure', 'cardiomyopathy', 'coronary artery disease']
                }
                
                for symptom_key, condition_list in symptom_mappings.items():
                    if symptom_lower in symptom_key or symptom_key in symptom_lower:
                        for mapped_condition in condition_list:
                            if mapped_condition in condition_name.lower():
                                score += 0.3
            
            if score > 0:
                scores[condition_name] = score
        
        # Sort by score and return top matches
        sorted_scores = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        
        results = []
        for condition_name, score in sorted_scores[:5]:
            condition = self.model.conditions[condition_name]
            results.append({
                'condition': condition_name,
                'confidence': min(score / 5.0, 1.0),  # Normalize confidence
                'system': condition.system.value,
                'icd_codes': [{'code': icd.code, 'description': icd.description} for icd in condition.icd_codes[:3]],
                'treatment_summary': {
                    'medicines': len(condition.medicines),
                    'diagnostic_procedures': len(condition.diagnostic_procedures),
                    'ongoing_procedures': len(condition.ongoing_procedures)
                }
            })
        
        return results
    
    def get_treatment_protocol(self, condition_name: str) -> Dict:
        """Get complete treatment protocol for a condition"""
        if not self.is_loaded:
            self.load_model()
        
        if condition_name not in self.model.conditions:
            return {'error': f'Condition "{condition_name}" not found'}
        
        condition = self.model.conditions[condition_name]
        
        return {
            'condition': condition.name,
            'system': condition.system.value,
            'icd_codes': [{'code': icd.code, 'description': icd.description} for icd in condition.icd_codes],
            'diagnostic_procedures': [
                {
                    'name': proc.name,
                    'code': proc.code,
                    'coverage_count': proc.coverage_count,
                    'type': 'diagnostic'
                } for proc in condition.diagnostic_procedures
            ],
            'ongoing_procedures': [
                {
                    'name': proc.name,
                    'code': proc.code,
                    'coverage_count': proc.coverage_count,
                    'type': 'ongoing'
                } for proc in condition.ongoing_procedures
            ],
            'medicines': [
                {
                    'name': med.name,
                    'active_ingredient': med.active_ingredient,
                    'medicine_class': med.medicine_class,
                    'strength': med.strength,
                    'costs': {
                        'core_priority_saver': med.cda_core_priority_saver,
                        'executive_comprehensive': med.cda_executive_comprehensive
                    },
                    'excluded_plans': [plan.value for plan in med.excluded_plans]
                } for med in condition.medicines
            ],
            'specialist_coverage': condition.specialist_coverage
        }
    
    def get_medicine_coverage(self, condition_name: str, plan_type: str) -> Dict:
        """Get medicine coverage for a condition and plan type"""
        if not self.is_loaded:
            self.load_model()
        
        if condition_name not in self.model.conditions:
            return {'error': f'Condition "{condition_name}" not found'}
        
        # Convert plan type string to enum
        try:
            plan_enum = PlanType(plan_type.lower())
        except ValueError:
            return {'error': f'Invalid plan type: {plan_type}'}
        
        condition = self.model.conditions[condition_name]
        covered_medicines = []
        excluded_medicines = []
        
        for medicine in condition.medicines:
            medicine_info = {
                'name': medicine.name,
                'active_ingredient': medicine.active_ingredient,
                'medicine_class': medicine.medicine_class,
                'strength': medicine.strength,
                'cost': medicine.cda_core_priority_saver if plan_enum in [PlanType.CORE, PlanType.PRIORITY, PlanType.SAVER] 
                       else medicine.cda_executive_comprehensive
            }
            
            if plan_enum not in medicine.excluded_plans:
                covered_medicines.append(medicine_info)
            else:
                excluded_medicines.append(medicine_info)
        
        return {
            'condition': condition_name,
            'plan_type': plan_type,
            'covered_medicines': covered_medicines,
            'excluded_medicines': excluded_medicines,
            'coverage_summary': {
                'total_medicines': len(condition.medicines),
                'covered_count': len(covered_medicines),
                'excluded_count': len(excluded_medicines),
                'coverage_percentage': len(covered_medicines) / len(condition.medicines) * 100 if condition.medicines else 0
            }
        }
    
    def calculate_treatment_cost(self, condition_name: str, plan_type: str, 
                               include_procedures: bool = True) -> Dict:
        """Calculate estimated treatment cost for a condition"""
        if not self.is_loaded:
            self.load_model()
        
        if condition_name not in self.model.conditions:
            return {'error': f'Condition "{condition_name}" not found'}
        
        try:
            plan_enum = PlanType(plan_type.lower())
        except ValueError:
            return {'error': f'Invalid plan type: {plan_type}'}
        
        condition = self.model.conditions[condition_name]
        
        # Calculate medicine costs
        medicine_costs = []
        total_medicine_cost = 0.0
        
        for medicine in condition.medicines:
            if plan_enum not in medicine.excluded_plans:
                cost = medicine.cda_core_priority_saver if plan_enum in [PlanType.CORE, PlanType.PRIORITY, PlanType.SAVER] else medicine.cda_executive_comprehensive
                medicine_costs.append({
                    'medicine': medicine.name,
                    'cost': cost
                })
                total_medicine_cost += cost
        
        # Calculate procedure costs (estimated)
        procedure_costs = []
        total_procedure_cost = 0.0
        
        if include_procedures:
            # Estimated costs for common procedures
            procedure_cost_estimates = {
                'ecg': 150.0,
                'echocardiography': 800.0,
                'blood test': 200.0,
                'x-ray': 300.0,
                'specialist consultation': 500.0
            }
            
            for procedure in condition.diagnostic_procedures + condition.ongoing_procedures:
                estimated_cost = 200.0  # Default estimate
                for key, cost in procedure_cost_estimates.items():
                    if key in procedure.name.lower():
                        estimated_cost = cost
                        break
                
                procedure_costs.append({
                    'procedure': procedure.name,
                    'estimated_cost': estimated_cost,
                    'coverage_count': procedure.coverage_count
                })
                total_procedure_cost += estimated_cost
        
        return {
            'condition': condition_name,
            'plan_type': plan_type,
            'cost_breakdown': {
                'medicines': {
                    'items': medicine_costs,
                    'total': total_medicine_cost
                },
                'procedures': {
                    'items': procedure_costs,
                    'total': total_procedure_cost
                }
            },
            'total_estimated_cost': total_medicine_cost + total_procedure_cost,
            'cost_summary': {
                'medicine_count': len(medicine_costs),
                'procedure_count': len(procedure_costs),
                'specialist_coverage': condition.specialist_coverage
            }
        }
    
    def search_conditions(self, query: str, system_filter: Optional[str] = None) -> List[Dict]:
        """Search for conditions matching a query"""
        if not self.is_loaded:
            self.load_model()
        
        query_lower = query.lower()
        matches = []
        
        for condition_name, condition in self.model.conditions.items():
            if system_filter and condition.system.value != system_filter.lower():
                continue
            
            # Check condition name
            if query_lower in condition_name.lower():
                matches.append({
                    'condition': condition_name,
                    'system': condition.system.value,
                    'match_type': 'name',
                    'icd_codes': len(condition.icd_codes),
                    'medicines': len(condition.medicines)
                })
                continue
            
            # Check ICD descriptions
            for icd in condition.icd_codes:
                if query_lower in icd.description.lower():
                    matches.append({
                        'condition': condition_name,
                        'system': condition.system.value,
                        'match_type': 'icd_description',
                        'icd_code': icd.code,
                        'icd_description': icd.description,
                        'medicines': len(condition.medicines)
                    })
                    break
        
        return matches
    
    def get_system_overview(self, system_type: str) -> Dict:
        """Get overview of a biological system"""
        if not self.is_loaded:
            self.load_model()
        
        try:
            system_enum = SystemType(system_type.lower())
        except ValueError:
            return {'error': f'Invalid system type: {system_type}'}
        
        system_conditions = {
            name: condition for name, condition in self.model.conditions.items()
            if condition.system == system_enum
        }
        
        # Calculate statistics
        total_medicines = sum(len(condition.medicines) for condition in system_conditions.values())
        total_procedures = sum(len(condition.diagnostic_procedures) + len(condition.ongoing_procedures) 
                              for condition in system_conditions.values())
        total_icd_codes = sum(len(condition.icd_codes) for condition in system_conditions.values())
        
        # Get medicine classes
        medicine_classes = set()
        for condition in system_conditions.values():
            for medicine in condition.medicines:
                if medicine.medicine_class:
                    medicine_classes.add(medicine.medicine_class)
        
        return {
            'system': system_type,
            'statistics': {
                'total_conditions': len(system_conditions),
                'total_medicines': total_medicines,
                'total_procedures': total_procedures,
                'total_icd_codes': total_icd_codes,
                'unique_medicine_classes': len(medicine_classes)
            },
            'conditions': list(system_conditions.keys()),
            'medicine_classes': list(medicine_classes)
        }
    
    def get_plan_comparison(self, condition_name: str) -> Dict:
        """Compare coverage across different plan types"""
        if not self.is_loaded:
            self.load_model()
        
        if condition_name not in self.model.conditions:
            return {'error': f'Condition "{condition_name}" not found'}
        
        condition = self.model.conditions[condition_name]
        plan_comparison = {}
        
        for plan_type in PlanType:
            covered_medicines = []
            excluded_medicines = []
            
            for medicine in condition.medicines:
                medicine_info = {
                    'name': medicine.name,
                    'active_ingredient': medicine.active_ingredient,
                    'medicine_class': medicine.medicine_class,
                    'cost': medicine.cda_core_priority_saver if plan_type in [PlanType.CORE, PlanType.PRIORITY, PlanType.SAVER] 
                           else medicine.cda_executive_comprehensive
                }
                
                if plan_type not in medicine.excluded_plans:
                    covered_medicines.append(medicine_info)
                else:
                    excluded_medicines.append(medicine_info)
            
            plan_comparison[plan_type.value] = {
                'covered_medicines': len(covered_medicines),
                'excluded_medicines': len(excluded_medicines),
                'coverage_percentage': len(covered_medicines) / len(condition.medicines) * 100 if condition.medicines else 0,
                'total_medicines': len(condition.medicines)
            }
        
        return {
            'condition': condition_name,
            'plan_comparison': plan_comparison,
            'summary': {
                'best_coverage': max(plan_comparison.items(), key=lambda x: x[1]['coverage_percentage'])[0],
                'worst_coverage': min(plan_comparison.items(), key=lambda x: x[1]['coverage_percentage'])[0]
            }
        }


class AuthiAPI:
    """REST API interface for Authi 1.0"""
    
    def __init__(self, data_directory: str):
        self.inference_engine = AuthiInferenceEngine(data_directory)
    
    def diagnose(self, symptoms: List[str], system_hint: Optional[str] = None) -> Dict:
        """API endpoint for diagnosis"""
        try:
            results = self.inference_engine.diagnose_from_symptoms(symptoms, system_hint)
            return {
                'status': 'success',
                'results': results,
                'query': {
                    'symptoms': symptoms,
                    'system_hint': system_hint
                }
            }
        except Exception as e:
            return {
                'status': 'error',
                'message': str(e)
            }
    
    def get_treatment(self, condition: str) -> Dict:
        """API endpoint for treatment protocol"""
        try:
            protocol = self.inference_engine.get_treatment_protocol(condition)
            return {
                'status': 'success',
                'protocol': protocol
            }
        except Exception as e:
            return {
                'status': 'error',
                'message': str(e)
            }
    
    def get_coverage(self, condition: str, plan_type: str) -> Dict:
        """API endpoint for medicine coverage"""
        try:
            coverage = self.inference_engine.get_medicine_coverage(condition, plan_type)
            return {
                'status': 'success',
                'coverage': coverage
            }
        except Exception as e:
            return {
                'status': 'error',
                'message': str(e)
            }
    
    def calculate_cost(self, condition: str, plan_type: str, include_procedures: bool = True) -> Dict:
        """API endpoint for cost calculation"""
        try:
            cost = self.inference_engine.calculate_treatment_cost(condition, plan_type, include_procedures)
            return {
                'status': 'success',
                'cost': cost
            }
        except Exception as e:
            return {
                'status': 'error',
                'message': str(e)
            }
    
    def search(self, query: str, system_filter: Optional[str] = None) -> Dict:
        """API endpoint for condition search"""
        try:
            results = self.inference_engine.search_conditions(query, system_filter)
            return {
                'status': 'success',
                'results': results,
                'query': {
                    'search_term': query,
                    'system_filter': system_filter
                }
            }
        except Exception as e:
            return {
                'status': 'error',
                'message': str(e)
            }


def main():
    """Main function to demonstrate Authi 1.0 inference"""
    data_dir = "/Users/tjmoipolai/Documents/Training Authi 1.0 New Mark Chronic"
    
    # Initialize inference engine
    inference_engine = AuthiInferenceEngine(data_dir)
    
    # Load model
    inference_engine.load_model()
    
    print("AUTHI 1.0 INFERENCE ENGINE")
    print("="*40)
    
    # Demonstrate diagnosis
    print("\n1. Diagnosis from symptoms:")
    symptoms = ["chest pain", "shortness of breath", "fatigue"]
    diagnosis = inference_engine.diagnose_from_symptoms(symptoms, "cardiovascular")
    for result in diagnosis[:3]:
        print(f"   - {result['condition']} (confidence: {result['confidence']:.2f})")
    
    # Demonstrate treatment protocol
    print("\n2. Treatment protocol for 'Hypertension':")
    protocol = inference_engine.get_treatment_protocol("Hypertension")
    print(f"   System: {protocol['system']}")
    print(f"   ICD Codes: {len(protocol['icd_codes'])}")
    print(f"   Medicines: {len(protocol['medicines'])}")
    print(f"   Procedures: {len(protocol['diagnostic_procedures']) + len(protocol['ongoing_procedures'])}")
    
    # Demonstrate coverage
    print("\n3. Medicine coverage for 'Diabetes mellitus Type 2' on 'executive' plan:")
    coverage = inference_engine.get_medicine_coverage("Diabetes mellitus Type 2", "executive")
    print(f"   Covered medicines: {coverage['coverage_summary']['covered_count']}")
    print(f"   Coverage percentage: {coverage['coverage_summary']['coverage_percentage']:.1f}%")
    
    # Demonstrate cost calculation
    print("\n4. Cost calculation for 'Cardiac failure' on 'comprehensive' plan:")
    cost = inference_engine.calculate_treatment_cost("Cardiac failure", "comprehensive")
    print(f"   Total estimated cost: R{cost['total_estimated_cost']:.2f}")
    print(f"   Medicine cost: R{cost['cost_breakdown']['medicines']['total']:.2f}")
    print(f"   Procedure cost: R{cost['cost_breakdown']['procedures']['total']:.2f}")
    
    # Demonstrate search
    print("\n5. Search for 'diabetes' conditions:")
    search_results = inference_engine.search_conditions("diabetes")
    for result in search_results[:3]:
        print(f"   - {result['condition']} ({result['system']})")
    
    # Demonstrate system overview
    print("\n6. Cardiovascular system overview:")
    overview = inference_engine.get_system_overview("cardiovascular")
    print(f"   Total conditions: {overview['statistics']['total_conditions']}")
    print(f"   Total medicines: {overview['statistics']['total_medicines']}")
    print(f"   Total procedures: {overview['statistics']['total_procedures']}")
    
    print("\n" + "="*40)
    print("AUTHI 1.0 INFERENCE DEMONSTRATION COMPLETE")
    print("="*40)


if __name__ == "__main__":
    main()
