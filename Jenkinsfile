pipeline {
    agent any

    environment {
        REGISTRY            = "docker.io"
        IMAGE_NAME          = "YOUR_DOCKERHUB_USER/omasim-load-tester"
        REGISTRY_CREDENTIAL = "dockerhub-credentials-id"
        GITOPS_REPO         = "git@github.com:YOUR_GITHUB_USER/YOUR_GITOPS_REPO.git"
        GITOPS_BRANCH       = "main"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build & Push Docker image') {
            steps {
                script {
                    def imageTag = "${env.BUILD_NUMBER}"
                    def appImage = docker.build("${IMAGE_NAME}:${imageTag}")

                    docker.withRegistry("https://${REGISTRY}", REGISTRY_CREDENTIAL) {
                        appImage.push()
                        appImage.push("latest")
                    }

                    env.BUILT_IMAGE_TAG = imageTag
                }
            }
        }

        stage('Update GitOps manifests (Helm values)') {
            steps {
                sh '''
                  rm -rf gitops-repo
                  git clone ${GITOPS_REPO} gitops-repo
                  cd gitops-repo
                  git checkout ${GITOPS_BRANCH}

                  sed -i "s/^  tag: .*/  tag: \"${BUILT_IMAGE_TAG}\"/" helm/omasim-load-tester/values.yaml

                  git config user.name "jenkins"
                  git config user.email "jenkins@example.com"
                  git commit -am "Update image tag to ${BUILT_IMAGE_TAG}" || echo "No changes to commit"
                  git push || echo "No changes to push"
                '''
            }
        }
    }
}
