
pipeline {
    agent any

    options {
        timestamps()
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'AquaLeaf source code checked out from GitHub'
                checkout scm
            }
        }

        stage('Environment Check') {
            steps {
                sh 'node --version'
                sh 'npm --version'
                sh 'docker --version'
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Build Docker Image') {
            steps {
                sh 'docker build -t aqualeaf:jenkins-build .'
            }
        }
    }

    post {
        success {
            echo 'AquaLeaf pipeline completed successfully!'
        }

        failure {
            echo 'AquaLeaf pipeline failed. Check the console output.'
        }
    }
}

