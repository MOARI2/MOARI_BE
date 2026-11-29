# GKE 백엔드 배포

- `backend.yaml`의 `PORT`는 `3000`이며 ClusterIP Service는 포트 `80`에서 컨테이너의 `3000`으로 연결한다.
- ConfigMap `moari-backend-config`에 `DB_HOST`, `DB_NAME`, `JWT_EXPIRES_IN`, `GEMINI_MODEL`을 설정한다.
- Secret `moari-backend-secret`에 `DB_USER`, `DB_PASSWORD`, `JWT_SECRET`, `GEMINI_API_KEY`, `MAIL_USER`, `MAIL_PASS`를 등록한다. PR #22의 크롤러 인증 변경이 배포되면 `CRAWL_API_KEY`도 등록한다.
- 예시 YAML은 키 목록을 확인하는 용도다. 실제 값을 Git에 넣지 않고, 배포 전에 대상 네임스페이스에 ConfigMap과 Secret을 만든다.
- 매니페스트에는 `metadata.namespace`를 지정하지 않는다. 초기 대상은 `default`이며 Jenkins의 `kubectl` 명령에도 `-n default`를 명시한다. 변경 시 네 리소스를 모두 같은 네임스페이스에 둔다.
- Startup, Readiness, Liveness probe는 모두 `GET /health`를 사용한다. DB 접속 여부는 별도로 검증한다.
