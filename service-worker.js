// 수변전설비 미믹 계통도 PWA 서비스워커
// 캐시 버전 — 파일을 수정할 때마다 이 숫자를 올리면 자동으로 업데이트됩니다
const CACHE_NAME = 'mimic-sld-v1';

// 오프라인 작동을 위해 캐싱할 파일 목록
const ASSETS = [
  './',
  './mimic_sld.html',
  './manifest.json'
];

// 설치 시: 파일들을 캐시에 저장
self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(ASSETS);
    }).then(function() {
      return self.skipWaiting();
    })
  );
});

// 활성화 시: 이전 버전 캐시 삭제
self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(
        names.filter(function(n) {
          return n !== CACHE_NAME;
        }).map(function(n) {
          return caches.delete(n);
        })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

// 요청 시: 캐시 우선, 없으면 네트워크 (오프라인 작동)
self.addEventListener('fetch', function(event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(function(cached) {
      if (cached) return cached;
      return fetch(event.request).then(function(response) {
        // 정상 응답이면 캐시에 추가 저장
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(function(cache) {
            cache.put(event.request, clone);
          });
        }
        return response;
      }).catch(function() {
        // 오프라인이고 캐시에도 없으면 메인 페이지로 폴백
        return caches.match('./mimic_sld.html');
      });
    })
  );
});
