from pydantic import BaseModel


class MetricCard(BaseModel):
    label: str
    value: int | float | str
    delta: str


class FunnelStage(BaseModel):
    name: str
    count: int


class AnalyticsDashboard(BaseModel):
    metrics: list[MetricCard]
    hiring_funnel: list[FunnelStage]
    applications_per_job: list[dict]
    top_skills: list[dict]
    monthly_hiring: list[dict]
    ai_accuracy: dict

