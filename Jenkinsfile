
pipeline {
    agent any

    options {
        timestamps()
        skipDefaultCheckout(true)
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out AquaLeaf source code'
                checkout scm
            }
        }

        stage('Docker Environment Check') {
            steps {
                sh 'docker --version'
                sh 'docker version'
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Building AquaLeaf Docker image'

                sh """
                    docker build \
                    -t aqualeaf:build-${BUILD_NUMBER} .
                """
            }
        }

        stage('Trivy Security Scan') {
            steps {
                echo 'Scanning AquaLeaf image for vulnerabilities'

                sh """
                    docker run --rm \
                    -v /var/run/docker.sock:/var/run/docker.sock \
                    -v trivy-cache:/root/.cache/ \
                    aquasec/trivy:latest image \
                    --severity HIGH,CRITICAL \
                    --exit-code 0 \
                    aqualeaf:build-${BUILD_NUMBER}
                """
            }
        }

        stage('Verify Docker Image') {
            steps {
                sh 'docker image inspect aqualeaf:build-${BUILD_NUMBER}'
            }
        }
    }

    post {
        success {
            echo 'AquaLeaf build and security scan completed!'
        }

        failure {
            echo 'Pipeline failed. Check the console output.'
        }
    }
}

