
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

        stage('Verify Docker Image') {
            steps {
                sh 'docker image inspect aqualeaf:build-${BUILD_NUMBER}'
            }
        }
    }

    post {
        success {
            echo 'AquaLeaf Docker build completed successfully!'
        }

        failure {
            echo 'AquaLeaf pipeline failed. Check the console output.'
        }
    }
}

