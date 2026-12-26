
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

        stage('Deploy AquaLeaf') {
            steps {
                script {
                    def rollbackImage = "aqualeaf:rollback-${BUILD_NUMBER}"

                    // Verify existing production application
                    sh '''
                        set -e

                        STATUS=$(docker inspect \
                            --format='{{.State.Health.Status}}' aqualeaf-app)

                        if [ "$STATUS" != "healthy" ]; then
                            echo "Existing application is not healthy."
                            exit 1
                        fi

                        CURRENT_IMAGE_ID=$(docker inspect \
                            --format='{{.Image}}' aqualeaf-app)

                        docker tag "$CURRENT_IMAGE_ID" \
                            aqualeaf:rollback-${BUILD_NUMBER}
                    '''

                    try {
                        // Deploy new image
                        sh '''
                            set -e

                            AQUALEAF_IMAGE="aqualeaf:build-${BUILD_NUMBER}" \
                            docker compose -p aqualeaf up \
                            -d --no-build --force-recreate aqualeaf-app
                        '''

                        // Verify application health
                        sh '''
                            set -e

                            for i in $(seq 1 45); do
                                STATUS=$(docker inspect \
                                    --format='{{.State.Health.Status}}' aqualeaf-app)

                                echo "Health status: $STATUS"

                                if [ "$STATUS" = "healthy" ]; then
                                    echo "Deployment successful."
                                    exit 0
                                fi

                                sleep 2
                            done

                            docker logs --tail 100 aqualeaf-app
                            exit 1
                        '''

                    } catch (err) {
                        echo 'Deployment failed. Rolling back.'

                        // Restore previous image
                        sh """
                            set -e

                            AQUALEAF_IMAGE="${rollbackImage}" \
                            docker compose -p aqualeaf up \
                            -d --no-build --force-recreate aqualeaf-app
                        """

                        // Verify rollback
                        sh '''
                            set -e

                            for i in $(seq 1 45); do
                                STATUS=$(docker inspect \
                                    --format='{{.State.Health.Status}}' aqualeaf-app)

                                if [ "$STATUS" = "healthy" ]; then
                                    echo "Rollback successful."
                                    exit 0
                                fi

                                sleep 2
                            done

                            docker logs --tail 100 aqualeaf-app
                            exit 1
                        '''

                        throw err
                    }
                }
            }
        }
    }

    post {
        success {
            echo 'AquaLeaf CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'Pipeline failed. Check the console output.'
        }
    }
}

