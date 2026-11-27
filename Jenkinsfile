node {
    def imageName = 'eunsolee/moari-backend'
    def isPR = env.CHANGE_ID != null
    def isReleaseBranch = env.BRANCH_NAME in ['develop', 'main']
    def image

    try {
        stage('Checkout') {
            checkout scm
        }

        stage('Build') {
            image = docker.build("${imageName}:${env.BUILD_NUMBER}")
        }

        stage('Test') {
            // 테스트 코드가 생기기 전까지는 node 실행만 확인합니다
            image.inside {
                sh 'node -v'
            }
        }

        if (!isPR && isReleaseBranch) {
            stage('Push') {
                docker.withRegistry('https://index.docker.io/v1/', 'dockerhub') {
                    image.push(env.BUILD_NUMBER)
                    image.push('latest')
                }
            }
        } else {
            echo "Push 생략 (PR=${isPR}, branch=${env.BRANCH_NAME})"
        }
    } finally {
        sh "docker rmi ${imageName}:${env.BUILD_NUMBER} ${imageName}:latest || true"
    }
}
