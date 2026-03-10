pipeline {
    agent any

    environment {
        DOCKER_COMPOSE_CMD = 'docker-compose'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        
        stage('Prepare Environment') {
            steps {
                withCredentials([file(credentialsId: 'petcare-env', variable: 'ENV_FILE')]) {
                    sh 'cp $ENV_FILE .env'
                }
                sh 'echo ".env 파일 세팅 완료"'
            }
        }

        stage('Docker Compose Down') {
            steps {
                sh "${DOCKER_COMPOSE_CMD} down"
            }
        }

        stage('Build & Deploy') {
            steps {
                sh "${DOCKER_COMPOSE_CMD} up -d --build"
            }
        }
        
        stage('Health Check') {
            steps {
                sleep time: 15, unit: 'SECONDS'
                sh 'curl -s -o /dev/null -w "%{http_code}" http://j14a608.p.ssafy.io:8000/health | grep 200'
            }
        }
    }
    
    post {
        success {
            echo '🚀 배포가 성공적으로 완료되었습니다!'
        }
        failure {
            echo '🚨 빌드 또는 배포 과정에 오류가 발생했습니다. Jenkins 로그를 확인하세요!'
        }
    }
}
