#!/usr/bin/env bash
set -euo pipefail

project_id='moari-gke-lab'
cluster='moari-gke'
region='asia-northeast3'
namespace='default'
image_tag="${1:-}"
diagnostics_dir="${DIAGNOSTICS_DIR:-./fe-deploy-diagnostics}"

if [[ -z "$image_tag" || "$image_tag" == *REPLACE_WITH_FE_IMAGE* || "$image_tag" == *:TAG ]]; then
  echo 'FE 이미지 태그가 필요합니다. 예: eunsolee/moari-frontend:develop-1' >&2
  exit 2
fi

gcloud config set project "$project_id"
gcloud container clusters get-credentials "$cluster" --region "$region" --project "$project_id"

mkdir -p "$diagnostics_dir"
if ! kubectl -n "$namespace" get deployment moari-backend >/dev/null 2>&1; then
  echo 'moari-backend Deployment를 찾을 수 없습니다.' >&2
  exit 3
fi
kubectl -n "$namespace" get deployment moari-backend service/moari-backend \
  -o wide | tee "$diagnostics_dir/backend-status.txt"

sed "s#REPLACE_WITH_FE_IMAGE:TAG#$image_tag#g" k8s/frontend.yaml \
  | kubectl -n "$namespace" apply -f -

if [[ "${APPLY_INGRESS:-false}" == 'true' ]]; then
  kubectl -n "$namespace" apply -f k8s/ingress.yaml
else
  echo 'Ingress는 적용하지 않았습니다. 외부 Load Balancer 생성 승인 후 APPLY_INGRESS=true로 다시 실행하세요.'
fi

kubectl -n "$namespace" rollout status deployment/moari-frontend --timeout=180s
kubectl -n "$namespace" get deployment,service,pods -l app=moari-frontend

if ! kubectl -n "$namespace" wait --for=condition=Ready pod -l app=moari-frontend --timeout=180s; then
  kubectl -n "$namespace" describe deployment moari-frontend > "$diagnostics_dir/frontend-describe.txt" || true
  kubectl -n "$namespace" get events --sort-by=.lastTimestamp > "$diagnostics_dir/events.txt" || true
  kubectl -n "$namespace" logs deployment/moari-frontend --all-containers --tail=200 > "$diagnostics_dir/frontend-logs.txt" || true
  exit 4
fi

kubectl -n "$namespace" describe deployment moari-frontend > "$diagnostics_dir/frontend-describe.txt"
kubectl -n "$namespace" get events --sort-by=.lastTimestamp > "$diagnostics_dir/events.txt"
