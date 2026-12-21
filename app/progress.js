(() => {
  const isVercel = location.hostname.endsWith('.vercel.app');
  const statusText = isVercel ? 'Vercel Preview 已部署' : '本機預覽';
  const deploymentRecord = isVercel
    ? `此頁正從 Vercel 預覽環境提供服務（${location.host}）。目前是可試用 Alpha，使用前請先閱讀本頁限制。`
    : '本機開發中；部署到 Vercel 後會在此顯示預覽狀態。';
  const status = document.querySelector('#deployStatus');
  const badge = document.querySelector('#deployBadge');
  const record = document.querySelector('#deploymentRecord');
  const recordBadge = document.querySelector('#deploymentBadge');
  if (status) status.textContent = statusText;
  if (badge) badge.textContent = isVercel ? 'ALPHA 0.1 · PREVIEW' : 'ALPHA 0.1 · LOCAL';
  if (record) record.textContent = deploymentRecord;
  if (recordBadge) {
    recordBadge.textContent = isVercel ? 'LIVE PREVIEW' : 'LOCAL';
    recordBadge.classList.toggle('is-next', !isVercel);
  }
})();
