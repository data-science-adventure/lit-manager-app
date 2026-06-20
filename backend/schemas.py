from typing import List, Any, Optional
from pydantic import BaseModel, Field

class Metadata(BaseModel):
    title: str
    citation: Optional[str] = ""
    year: str
    publisher: Optional[str] = ""
    extraction_paradigm: str

class TechnicalPipeline(BaseModel):
    source_artifact: Optional[str] = ""
    source_artifact_name: Optional[str] = ""
    source_artifact_location: Optional[str] = ""
    source_specific_details: Optional[str] = ""
    # Safe defaults ensure the app won't crash if these are missing 👇
    target_uml_diagrams: List[str] = Field(default_factory=list)
    output_representation: Optional[str] = ""

class TraditionalTrackDetails(BaseModel):
    parsing_infrastructure: Optional[str] = ""
    extraction_rules: Optional[str] = ""

class GenAITrackDetails(BaseModel):
    models_evaluated: List[str] = Field(default_factory=list)
    architecture_pattern: Optional[str] = ""
    verification_loop: Optional[str] = ""

class StaticStructuralMetrics(BaseModel):
    applicable: Optional[str] = "False"
    node_precision_recall: Optional[str] = ""
    edge_alignment: Optional[str] = ""
    graph_edit_distance: Optional[str] = ""

class BehavioralTemporalMetrics(BaseModel):
    applicable: Optional[str] = "False"
    lifeline_precision_recall: Optional[str] = ""
    message_ordering_accuracy: Optional[str] = ""
    control_flow_fidelity: Optional[str] = ""

class EmpiricalEvaluation(BaseModel):
    research_questions: List[Any] = Field(default_factory=list)
    benchmark_dataset: Optional[str] = ""
    evaluation_scale: Optional[str] = ""
    diagram_syntax_validity_rate: Optional[str] = ""
    static_structural_metrics: Optional[StaticStructuralMetrics] = None
    behavioral_temporal_metrics: Optional[BehavioralTemporalMetrics] = None

class EditorialCritique(BaseModel):
    core_contribution: str
    threats_to_validity: Optional[str] = ""
    future_work: Optional[str] = ""

class LiteratureRecord(BaseModel):
    metadata: Metadata
    technical_pipeline: TechnicalPipeline
    traditional_track_details: Optional[TraditionalTrackDetails] = None
    genai_track_details: Optional[GenAITrackDetails] = None
    empirical_evaluation: Optional[EmpiricalEvaluation] = None
    editorial_critique: EditorialCritique