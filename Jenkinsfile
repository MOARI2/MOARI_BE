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

        if (!isPR && env.BRANCH_NAME == 'main') {
            stage('Deploy to GKE') {
                // 이번 빌드 태그로 이미지 교체 (워크스페이스 파일만 바뀌고 커밋되지 않음)
                sh "sed -i 's|eunsolee/moari-backend:.*|eunsolee/moari-backend:${tag}|' k8s/backend.yaml"

                // k8s/ 폴더 전체 금지: 예시 Secret·ConfigMap이 실제 값을 덮어씀
                step([
                    $class: 'KubernetesEngineBuilder',
                    projectId: 'moari-gke-lab',
                    clusterName: 'moari-gke',
                    location: 'asia-northeast3',
                    manifestPattern: 'k8s/backend.yaml',
                    credentialsId: '28f43764-032f-4eb5-817b-6460e5832e3b',
                    verifyDeployments: true
                ])
            }
        }
    } finally {
        sh "docker rmi ${imageName}:${tag} ${imageName}:latest ${imageName}:develop || true"
    }
}
