pipeline {
    agent any

    tools {
        nodejs 'Node-20'
    }

    environment {
        AWS_REGION     = 'ap-south-1'
        AWS_ACCOUNT_ID = '123456789012'   // ← REPLACE with your real 12-digit AWS account ID
        ECR_REGISTRY   = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
        EKS_CLUSTER    = 'chocojava-eks'
        IMAGE_NAME     = 'chocojava/frontend'
        IMAGE_TAG      = "${env.BUILD_NUMBER}-${env.GIT_COMMIT.take(8)}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build') {
            steps {
                sh 'npm ci && npm run build'
            }
        }

        stage('Login to ECR') {
            steps {
                withAWS(credentials: 'aws-creds', region: env.AWS_REGION) {
                    sh '''
                        aws ecr get-login-password --region $AWS_REGION | \
                          docker login --username AWS --password-stdin $ECR_REGISTRY
                    '''
                }
            }
        }

        stage('Build & Push Image') {
            steps {
                sh '''
                    docker build -t $ECR_REGISTRY/$IMAGE_NAME:$IMAGE_TAG .
                    docker push $ECR_REGISTRY/$IMAGE_NAME:$IMAGE_TAG
                '''
            }
        }

        stage('Deploy') {
            steps {
                withAWS(credentials: 'aws-creds', region: env.AWS_REGION) {
                    sh '''
                        aws eks update-kubeconfig --name $EKS_CLUSTER --region $AWS_REGION
                        kubectl set image deployment/frontend \
                          frontend=$ECR_REGISTRY/$IMAGE_NAME:$IMAGE_TAG \
                          -n chocojava
                        kubectl rollout status deployment/frontend -n chocojava --timeout=300s
                    '''
                }
            }
        }
    }

    post {
        always {
            sh 'docker image prune -f || true'
        }
        success {
            echo "Frontend image ${IMAGE_TAG} deployed to chocojava namespace."
        }
        failure {
            echo "Frontend pipeline failed at build #${env.BUILD_NUMBER}. Check console output."
        }
    }
}
