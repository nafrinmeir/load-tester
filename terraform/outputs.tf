output "cluster_name" {
  value = google_container_cluster.gke.name
}

output "location" {
  value = google_container_cluster.gke.location
}
