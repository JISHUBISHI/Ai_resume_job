from typing import Any
from pymongo.database import Database

from app.schemas.analytics import AnalyticsDashboard, FunnelStage, MetricCard


class AnalyticsService:
    def __init__(self, db: Database[dict[str, Any]]):
        self.db = db

    def dashboard(self) -> AnalyticsDashboard:
        total_jobs = self.db.jobs.count_documents({})
        total_candidates = self.db.candidates.count_documents({})
        hired = self.db.applications.count_documents({"status": "hired"})
        rejected = self.db.applications.count_documents({"status": "rejected"})
        
        # Calculate averages using MongoDB aggregation pipeline
        resume_pipeline = [{"$group": {"_id": None, "avg_quality": {"$avg": "$quality_score"}}}]
        resume_agg = list(self.db.resumes.aggregate(resume_pipeline))
        avg_resume = resume_agg[0]["avg_quality"] if resume_agg and resume_agg[0]["avg_quality"] else 0
        
        match_pipeline = [{"$group": {"_id": None, "avg_match": {"$avg": "$match_score"}}}]
        match_agg = list(self.db.applications.aggregate(match_pipeline))
        avg_match = match_agg[0]["avg_match"] if match_agg and match_agg[0]["avg_match"] else 0
        
        applications = self.db.applications.count_documents({})
        success_rate = round((hired / applications) * 100, 1) if applications else 0

        return AnalyticsDashboard(
            metrics=[
                MetricCard(label="Total Jobs", value=total_jobs, delta="+12%"),
                MetricCard(label="Total Candidates", value=total_candidates, delta="+18%"),
                MetricCard(label="Hiring Success Rate", value=f"{success_rate}%", delta="+4.1%"),
                MetricCard(label="Average Resume Score", value=round(avg_resume, 1), delta="+6.4"),
                MetricCard(label="Average Match Score", value=round(avg_match, 1), delta="+3.2"),
                MetricCard(label="Rejected Candidates", value=rejected, delta="-2%"),
            ],
            hiring_funnel=[
                FunnelStage(name="Applied", count=self._status_count("applied")),
                FunnelStage(name="Screened", count=self._status_count("screened")),
                FunnelStage(name="Interview", count=self._status_count("interview")),
                FunnelStage(name="Offer", count=self._status_count("offer")),
                FunnelStage(name="Hired", count=hired),
            ],
            applications_per_job=self._applications_per_job(),
            top_skills=[
                {"skill": "Python", "count": 48},
                {"skill": "React", "count": 41},
                {"skill": "SQL", "count": 36},
                {"skill": "FastAPI", "count": 24},
            ],
            monthly_hiring=[
                {"month": "Jan", "hires": 4},
                {"month": "Feb", "hires": 6},
                {"month": "Mar", "hires": 8},
                {"month": "Apr", "hires": 7},
                {"month": "May", "hires": 11},
            ],
            ai_accuracy={"screening_agreement": 0.87, "false_positive_rate": 0.08, "manual_review_rate": 0.19},
        )

    def _status_count(self, status: str) -> int:
        return self.db.applications.count_documents({"status": status})

    def _applications_per_job(self) -> list[dict]:
        # Aggregate applications count per job_id, then join with jobs collection
        pipeline = [
            {
                "$lookup": {
                    "from": "applications",
                    "localField": "id",
                    "foreignField": "job_id",
                    "as": "job_applications"
                }
            },
            {
                "$project": {
                    "title": 1,
                    "app_count": {"$size": "$job_applications"}
                }
            },
            {
                "$sort": {"app_count": -1}
            },
            {
                "$limit": 8
            }
        ]
        
        results = self.db.jobs.aggregate(pipeline)
        return [{"job": row["title"], "applications": row["app_count"]} for row in results]
