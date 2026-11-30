node {
    def imageName = 'eunsolee/moari-backend'
    def isPR = env.CHANGE_ID != null
    def isReleaseBranch = (env.BRANCH_NAME == 'develop' || env.BRANCH_NAME == 'main')
    def tag = "${env.BRANCH_NAME.replaceAll('[^A-Za-z0-9_.-]', '-')}-${env.BUILD_NUMBER}"
    def image

    try {
        stage('Checkout') {
            checkout scm
        }

        stage('Lint & Test') {
            // 운영 이미지에는 devDependencies가 없어서 별도 Node 컨테이너에서 실행
            docker.image('node:24-slim').inside('-e HOME=/tmp -e CI=true') {
                sh 'npm ci'
                sh 'npm run lint'
                sh 'npm test'
            }
        }

        stage('Build') {
            image = docker.build("${imageName}:${tag}")
        }

        if (!isPR && isReleaseBranch) {
            stage('Push') {
                docker.withRegistry('https://index.docker.io/v1/', 'dockerhub') {
                    image.push(tag)
                    image.push(env.BRANCH_NAME == 'main' ? 'latest' : 'develop')
                }
            }
        } else {
            echo "Push 생략 (PR=${isPR}, branch=${env.BRANCH_NAME})"
        }
    } finally {
        sh "docker rmi ${imageName}:${tag} ${imageName}:latest ${imageName}:develop || true"
    }
}
