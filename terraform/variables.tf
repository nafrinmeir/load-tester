variable "project_id" {
  description = "GCP project ID"
  type        = string
}

variable "region" {
  description = "GCP region"
  type        = string
  default     = "me-west1"
}

variable "cluster_name" {
  description = "GKE cluster name"
  type        = string
  default     = "omasim-gke"
}
