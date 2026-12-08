/**
 * app.js - Arquitetura Hierárquica: Lugares (UANs) -> Múltiplas Avaliações Temporais
 * Resolução ANVISA RDC nº 275/2002
 */

document.addEventListener('DOMContentLoaded', () => {
  // Estado central da aplicação
  const state = {
    currentView: 'PLACES', // 'PLACES' | 'PLACE_HISTORY' | 'CHECKLIST' | 'COMPARE'
    activePlaceId: null,
    activeEvalId: null,

    // Filtros do Hub de Lugares
    placeSearchQuery: '',

    // Filtros do Checklist
    checklistCategory: 'ALL',
    checklistStatus: 'ALL',
    checklistSearchQuery: '',

    // Comparações Selecionadas
    comparedEvalIds: new Set(),

    // Visualização Gráfica da Avaliação
    activeChartType: 'bar', // 'bar' | 'radar' | 'pie' | 'evolution'
    isChartCollapsed: false
  };

  // Mapeamento DOM
  const dom = {
    // Top Bar
    navLogo: document.getElementById('navLogo'),
    navBtnPlaces: document.getElementById('navBtnPlaces'),
    navBtnCompare: document.getElementById('navBtnCompare'),
    btnHeaderNewPlace: document.getElementById('btnHeaderNewPlace'),
    btnOpenBackup: document.getElementById('btnOpenBackup'),

    // Visões
    viewPlacesList: document.getElementById('viewPlacesList'),
    viewPlaceHistory: document.getElementById('viewPlaceHistory'),
    viewChecklistWorkspace: document.getElementById('viewChecklistWorkspace'),
    viewComparative: document.getElementById('viewComparative'),

    // View 1: Hub de Lugares
    badgeTotalPlacesCount: document.getElementById('badgeTotalPlacesCount'),
    btnQuickCompareAll: document.getElementById('btnQuickCompareAll'),
    btnCreatePlaceHero: document.getElementById('btnCreatePlaceHero'),
    searchPlaceInput: document.getElementById('searchPlaceInput'),
    placesCardsContainer: document.getElementById('placesCardsContainer'),
    placesEmptyState: document.getElementById('placesEmptyState'),
    btnEmptyCreatePlace: document.getElementById('btnEmptyCreatePlace'),

    // View 2: Histórico do Lugar Selecionado
    btnBackToPlaces: document.getElementById('btnBackToPlaces'),
    btnEditPlaceData: document.getElementById('btnEditPlaceData'),
    btnComparePlaceEvals: document.getElementById('btnComparePlaceEvals'),
    btnCreateEvalInPlace: document.getElementById('btnCreateEvalInPlace'),
    placeHistoryBadgeCode: document.getElementById('placeHistoryBadgeCode'),
    placeHistoryCategory: document.getElementById('placeHistoryCategory'),
    placeHistoryEvalsCount: document.getElementById('placeHistoryEvalsCount'),
    placeHistoryName: document.getElementById('placeHistoryName'),
    placeHistoryLead: document.getElementById('placeHistoryLead'),
    placeHistoryAddress: document.getElementById('placeHistoryAddress'),
    placeHistoryEvolutionBox: document.getElementById('placeHistoryEvolutionBox'),
    evaluationsTimelineContainer: document.getElementById('evaluationsTimelineContainer'),

    // View 3: Checklist Workspace
    btnBackToPlaceHistory: document.getElementById('btnBackToPlaceHistory'),
    btnBackToPlaceText: document.getElementById('btnBackToPlaceText'),
    btnDetailEditEval: document.getElementById('btnDetailEditEval'),
    btnDetailDuplicateEval: document.getElementById('btnDetailDuplicateEval'),
    btnDetailCompareThis: document.getElementById('btnDetailCompareThis'),
    btnDetailPrintReport: document.getElementById('btnDetailPrintReport'),
    evalBadgePlaceCode: document.getElementById('evalBadgePlaceCode'),
    evalBadgeType: document.getElementById('evalBadgeType'),
    evalDateFormatted: document.getElementById('evalDateFormatted'),
    evalPlaceAndTitle: document.getElementById('evalPlaceAndTitle'),
    evalLeadAndEvaluator: document.getElementById('evalLeadAndEvaluator'),
    selectQuickEvalSwitch: document.getElementById('selectQuickEvalSwitch'),
    evalAdequacyPct: document.getElementById('evalAdequacyPct'),
    evalSimRatio: document.getElementById('evalSimRatio'),
    evalInadequacyPct: document.getElementById('evalInadequacyPct'),
    evalNaoRatio: document.getElementById('evalNaoRatio'),
    evalGroupBadge: document.getElementById('evalGroupBadge'),
    evalGroupDesc: document.getElementById('evalGroupDesc'),
    evalCompletionText: document.getElementById('evalCompletionText'),
    evalProgressBar: document.getElementById('evalProgressBar'),
    evalSimCount: document.getElementById('evalSimCount'),
    evalNaoCount: document.getElementById('evalNaoCount'),
    evalNaCount: document.getElementById('evalNaCount'),
    evalPendingCount: document.getElementById('evalPendingCount'),
    evalBlockCardsGrid: document.getElementById('evalBlockCardsGrid'),
    chartContainerBody: document.getElementById('chartContainerBody'),
    evalChartCanvas: document.getElementById('evalChartCanvas'),
    btnToggleChartCollapse: document.getElementById('btnToggleChartCollapse'),
    iconChartCollapse: document.getElementById('iconChartCollapse'),
    textChartCollapse: document.getElementById('textChartCollapse'),
    chartInsightsFooter: document.getElementById('chartInsightsFooter'),
    btnChartEvolution: document.getElementById('btnChartEvolution'),
    filteredItemsCount: document.getElementById('filteredItemsCount'),
    searchInput: document.getElementById('searchInput'),
    blockTabsContainer: document.getElementById('blockTabsContainer'),
    btnMarkAllYes: document.getElementById('btnMarkAllYes'),
    checklistItemsList: document.getElementById('checklistItemsList'),

    // View 4: Matriz Comparativa
    btnBackFromCompare: document.getElementById('btnBackFromCompare'),
    btnCopyTable: document.getElementById('btnCopyTable'),
    btnExportCSV: document.getElementById('btnExportCSV'),
    compareEvaluationsGroupedContainer: document.getElementById('compareEvaluationsGroupedContainer'),
    tableUanComparative: document.getElementById('tableUanComparative'),
    comparativeTableBody: document.getElementById('comparativeTableBody'),
    tableSourceInput: document.getElementById('tableSourceInput'),

    // Modais Lugar
    modalPlaceForm: document.getElementById('modalPlaceForm'),
    modalPlaceTitle: document.getElementById('modalPlaceTitle'),
    btnClosePlaceForm: document.getElementById('btnClosePlaceForm'),
    btnCancelPlaceForm: document.getElementById('btnCancelPlaceForm'),
    formPlace: document.getElementById('formPlace'),
    formPlaceId: document.getElementById('formPlaceId'),
    formPlaceCode: document.getElementById('formPlaceCode'),
    formPlaceCategory: document.getElementById('formPlaceCategory'),
    formPlaceName: document.getElementById('formPlaceName'),
    formPlaceLead: document.getElementById('formPlaceLead'),
    formPlaceAddress: document.getElementById('formPlaceAddress'),
    btnDeletePlace: document.getElementById('btnDeletePlace'),

    // Modais Avaliação
    modalEvalForm: document.getElementById('modalEvalForm'),
    modalEvalTitle: document.getElementById('modalEvalTitle'),
    btnCloseEvalForm: document.getElementById('btnCloseEvalForm'),
    btnCancelEvalForm: document.getElementById('btnCancelEvalForm'),
    formEval: document.getElementById('formEval'),
    formEvalId: document.getElementById('formEvalId'),
    formEvalPlaceId: document.getElementById('formEvalPlaceId'),
    formEvalTitleText: document.getElementById('formEvalTitleText'),
    formEvalDate: document.getElementById('formEvalDate'),
    formEvalType: document.getElementById('formEvalType'),
    formEvalEvaluator: document.getElementById('formEvalEvaluator'),
    boxCloneFromPrevious: document.getElementById('boxCloneFromPrevious'),
    chkCloneAnswers: document.getElementById('chkCloneAnswers'),
    formEvalNotes: document.getElementById('formEvalNotes'),
    btnDeleteEval: document.getElementById('btnDeleteEval'),

    // Google Drive AppData (Banco de Dados em Nuvem)
    btnOpenGoogleDrive: document.getElementById('btnOpenGoogleDrive'),
    gdriveHeaderStatusText: document.getElementById('gdriveHeaderStatusText'),
    gdriveHeaderStatusDot: document.getElementById('gdriveHeaderStatusDot'),
    headerUserImg: document.getElementById('headerUserImg'),
    headerUserInitial: document.getElementById('headerUserInitial'),
    modalGoogleDrive: document.getElementById('modalGoogleDrive'),
    btnCloseGoogleDrive: document.getElementById('btnCloseGoogleDrive'),
    boxDriveStatusConnected: document.getElementById('boxDriveStatusConnected'),
    boxDriveStatusDisconnected: document.getElementById('boxDriveStatusDisconnected'),
    driveUserAvatarContainer: document.getElementById('driveUserAvatarContainer'),
    driveUserInitial: document.getElementById('driveUserInitial'),
    driveUserImg: document.getElementById('driveUserImg'),
    driveUserName: document.getElementById('driveUserName'),
    driveUserEmail: document.getElementById('driveUserEmail'),
    driveLastSyncLabel: document.getElementById('driveLastSyncLabel'),
    btnDriveSyncNow: document.getElementById('btnDriveSyncNow'),
    btnDriveDisconnect: document.getElementById('btnDriveDisconnect'),

    // Tela de entrada (login com Google)
    viewLogin: document.getElementById('viewLogin'),
    btnLoginGoogle: document.getElementById('btnLoginGoogle'),
    btnLoginContinue: document.getElementById('btnLoginContinue'),
    btnLoginOtherAccount: document.getElementById('btnLoginOtherAccount'),
    loginKnownAccount: document.getElementById('loginKnownAccount'),
    loginKnownEmail: document.getElementById('loginKnownEmail'),
    loginStatusMsg: document.getElementById('loginStatusMsg'),
    btnDriveConnect: document.getElementById('btnDriveConnect'),

    // Modal Backup
    modalBackup: document.getElementById('modalBackup'),
    btnCloseBackup: document.getElementById('btnCloseBackup'),
    btnExportJSON: document.getElementById('btnExportJSON'),
    inputImportJSON: document.getElementById('inputImportJSON'),
    selectExportScope: document.getElementById('selectExportScope'),
    btnExportPlace: document.getElementById('btnExportPlace'),

    // Modal Importação
    modalImport: document.getElementById('modalImport'),
    btnCloseImport: document.getElementById('btnCloseImport'),
    btnCancelImport: document.getElementById('btnCancelImport'),
    btnConfirmImport: document.getElementById('btnConfirmImport'),
    importFileInfo: document.getElementById('importFileInfo'),
    importPlacesList: document.getElementById('importPlacesList'),
    importConflictBox: document.getElementById('importConflictBox'),

    // Modal Boas-vindas
    modalWelcome: document.getElementById('modalWelcome'),
    btnWelcomeOpenExample: document.getElementById('btnWelcomeOpenExample'),
    btnWelcomeClose: document.getElementById('btnWelcomeClose'),

    // Impressão
    printEstablishment: document.getElementById('printEstablishment'),
    printCode: document.getElementById('printCode'),
    printEvalTitle: document.getElementById('printEvalTitle'),
    printDate: document.getElementById('printDate'),
    printTechnicalLead: document.getElementById('printTechnicalLead'),
    printEvaluator: document.getElementById('printEvaluator'),
    printAdequacy: document.getElementById('printAdequacy'),
    printInadequacy: document.getElementById('printInadequacy'),
    printGroup: document.getElementById('printGroup'),
    printBlocksTableBody: document.getElementById('printBlocksTableBody'),
    printNonConformitiesList: document.getElementById('printNonConformitiesList'),
    printSignLead: document.getElementById('printSignLead'),

    // Toast
    toastNotification: document.getElementById('toastNotification'),
    toastMessage: document.getElementById('toastMessage')
  };

  function showToast(message) {
    dom.toastMessage.textContent = message;
    dom.toastNotification.classList.remove('translate-y-16', 'opacity-0', 'pointer-events-none');
    setTimeout(() => {
      dom.toastNotification.classList.add('translate-y-16', 'opacity-0', 'pointer-events-none');
    }, 2800);
  }

  // ==========================================================================
  // TELA DE ENTRADA: o app só abre depois de entrar com o Google. Se a sessão
  // expira durante o uso, a pessoa continua no app (as alterações ficam
  // pendentes) e só reconecta; ao recarregar a página sem sessão, volta aqui.
  // ==========================================================================

  let appUnlocked = false;

  function lockApp() {
    appUnlocked = false;
    renderAuthGate();
  }

  function renderAuthGate() {
    if (typeof GoogleDriveSync === 'undefined') return;
    const info = GoogleDriveSync.getStatus();
    if (info.isConnected) appUnlocked = true;

    dom.viewLogin.classList.toggle('hidden', appUnlocked);
    document.body.classList.toggle('overflow-hidden', !appUnlocked);
    if (appUnlocked) return;

    const known = info.user?.emailAddress;
    dom.loginKnownAccount.classList.toggle('hidden', !known);
    dom.btnLoginGoogle.classList.toggle('hidden', Boolean(known));
    if (known) dom.loginKnownEmail.textContent = known;

    const busy = info.status === 'CONNECTING' || info.status === 'SYNCING';
    [dom.btnLoginGoogle, dom.btnLoginContinue, dom.btnLoginOtherAccount].forEach(btn => { btn.disabled = busy; });

    const showMsg = busy || info.status === 'ERROR' ||
      ['Janela de login fechada.', 'Acesso cancelado pelo usuário.'].includes(info.message);
    dom.loginStatusMsg.classList.toggle('hidden', !showMsg);
    dom.loginStatusMsg.textContent = busy ? 'Aguardando o Google...' : info.message;
    dom.loginStatusMsg.className = `text-xs text-center font-medium ${info.status === 'ERROR' ? 'text-rose-700' : 'text-slate-500'}${showMsg ? '' : ' hidden'}`;
  }

  function renderGoogleDriveStatus() {
    if (typeof GoogleDriveSync === 'undefined' || !dom.btnOpenGoogleDrive) return;
    renderAuthGate();
    const info = GoogleDriveSync.getStatus();

    // Botão de perfil: foto (ou inicial) da conta, primeiro nome e um ponto de status
    const user = info.user || null;
    const firstName = user && user.displayName ? user.displayName.split(' ')[0] : '';
    if (user && user.photoLink) {
      dom.headerUserImg.src = user.photoLink;
      dom.headerUserImg.classList.remove('hidden');
      dom.headerUserInitial.classList.add('hidden');
    } else {
      dom.headerUserImg.classList.add('hidden');
      dom.headerUserInitial.classList.remove('hidden');
      if (firstName) dom.headerUserInitial.textContent = firstName.charAt(0).toUpperCase();
      else dom.headerUserInitial.innerHTML = '<i class="fa-solid fa-user text-[11px]"></i>';
    }

    const dot = 'absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white';
    const states = {
      DISCONNECTED: ['Reconectar', 'bg-amber-400', 'Sessão expirada: clique para reconectar'],
      CONNECTING: ['Conectando...', 'bg-blue-500 animate-pulse', 'Conectando à sua conta Google'],
      SYNCING: ['Salvando...', 'bg-blue-500 animate-pulse', 'Salvando no Google Drive'],
      SYNCED: [firstName || 'Conta', 'bg-emerald-500', user && user.emailAddress ? `${user.emailAddress} • dados salvos` : 'Dados salvos'],
      ERROR: ['Erro ao salvar', 'bg-rose-500', 'Erro ao salvar no Google Drive'],
    };
    const [label, color, title] = states[info.status] || [firstName || 'Conta', 'bg-slate-300', 'Sua conta'];
    dom.gdriveHeaderStatusText.textContent = label;
    dom.gdriveHeaderStatusDot.className = `${dot} ${color}`;
    dom.btnOpenGoogleDrive.title = `${title} • clique para ver a conta ou sair`;

    refreshDriveModal();
  }

  function refreshDriveModal() {
    if (typeof GoogleDriveSync === 'undefined' || !dom.modalGoogleDrive) return;
    const info = GoogleDriveSync.getStatus();

    // Atualiza estado de conexão
    if (info.isConnected) {
      dom.boxDriveStatusConnected.classList.remove('hidden');
      dom.boxDriveStatusDisconnected.classList.add('hidden');

      const user = info.user || {};
      dom.driveUserName.textContent = user.displayName || 'Usuário Google';
      dom.driveUserEmail.textContent = user.emailAddress || 'Conta autorizada';

      if (user.photoLink) {
        dom.driveUserImg.src = user.photoLink;
        dom.driveUserImg.classList.remove('hidden');
        dom.driveUserInitial.classList.add('hidden');
      } else {
        dom.driveUserInitial.textContent = (user.displayName || 'G').charAt(0).toUpperCase();
        dom.driveUserInitial.classList.remove('hidden');
        dom.driveUserImg.classList.add('hidden');
      }

      dom.driveLastSyncLabel.textContent = info.lastSync ? `Hoje às ${info.lastSync}` : 'Sincronizado';
    } else {
      dom.boxDriveStatusConnected.classList.add('hidden');
      dom.boxDriveStatusDisconnected.classList.remove('hidden');
    }
  }

  // ==========================================================================
  // EXPORTAR / IMPORTAR: tudo ou um lugar só, para compartilhar entre pessoas
  // ==========================================================================

  let pendingImport = null;

  function slugify(text) {
    return String(text || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '')
      .slice(0, 40) || 'lugar';
  }

  function fillExportScopeOptions() {
    const select = dom.selectExportScope;
    select.innerHTML = '';
    select.add(new Option('Todos os lugares', ''));
    Store.getPlaces().forEach(p => {
      select.add(new Option(`Só: ${p.code || 'UAN'} - ${p.name || p.establishment || ''}`, p.id));
    });
  }

  function exportToFile(placeId = null) {
    const jsonStr = Store.exportJSON(placeId);
    if (!jsonStr) {
      showToast('Lugar não encontrado.');
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    let fileName = `bpf_uan_todos_os_lugares_${today}.json`;
    if (placeId) {
      const place = Store.getPlace(placeId);
      fileName = `bpf_uan_${slugify(`${place.code}_${place.name || place.establishment}`)}_${today}.json`;
    }
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    showToast(placeId ? 'Lugar exportado!' : 'Todos os lugares exportados!');
  }

  function openImportPreview(parsed, fileName) {
    pendingImport = parsed;
    const analysis = Store.analyzeImport(parsed.places);
    const totalEvals = parsed.places.reduce((n, p) => n + p.evaluations.length, 0);
    const exportedAt = parsed.exportedAt ? new Date(parsed.exportedAt).toLocaleDateString('pt-BR') : null;

    dom.importFileInfo.textContent =
      `${fileName}: ${parsed.places.length} ${parsed.places.length === 1 ? 'lugar' : 'lugares'}, ` +
      `${totalEvals} ${totalEvals === 1 ? 'avaliação' : 'avaliações'}` +
      (exportedAt ? `, exportado em ${exportedAt}.` : '.');

    dom.importPlacesList.innerHTML = '';
    analysis.forEach(({ place, exists, newEvals, changedEvals }) => {
      const li = document.createElement('li');
      li.className = 'p-2.5 rounded-lg border border-slate-200 bg-white text-xs flex items-start justify-between gap-2';

      const info = document.createElement('div');
      const title = document.createElement('p');
      title.className = 'font-bold text-slate-800';
      title.textContent = `${place.code || 'UAN'} - ${place.name || place.establishment || ''}`;
      const detail = document.createElement('p');
      detail.className = 'text-slate-500';
      if (!exists) {
        detail.textContent = `${place.evaluations.length} ${place.evaluations.length === 1 ? 'avaliação' : 'avaliações'}`;
      } else {
        const parts = [];
        if (newEvals) parts.push(`${newEvals} ${newEvals === 1 ? 'avaliação nova' : 'avaliações novas'}`);
        if (changedEvals) parts.push(`${changedEvals} ${changedEvals === 1 ? 'avaliação diferente da sua' : 'avaliações diferentes das suas'}`);
        detail.textContent = parts.length ? parts.join(', ') : 'Igual ao que você já tem';
      }
      info.append(title, detail);

      const badge = document.createElement('span');
      badge.className = exists
        ? 'shrink-0 text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-300'
        : 'shrink-0 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300';
      badge.textContent = exists ? 'Já existe' : 'Novo';

      li.append(info, badge);
      dom.importPlacesList.appendChild(li);
    });

    dom.importConflictBox.classList.toggle('hidden', !analysis.some(a => a.exists));
    const mergeRadio = dom.importConflictBox.querySelector('input[value="merge"]');
    if (mergeRadio) mergeRadio.checked = true;

    dom.modalImport.classList.remove('hidden');
    dom.modalImport.classList.add('flex');
  }

  function closeImportPreview() {
    pendingImport = null;
    dom.modalImport.classList.add('hidden');
    dom.modalImport.classList.remove('flex');
  }

  function confirmImport() {
    if (!pendingImport) return;
    const mode = dom.importConflictBox.querySelector('input[name="importConflictMode"]:checked')?.value || 'merge';
    const s = Store.importPlaces(pendingImport.places, mode);
    closeImportPreview();

    const parts = [];
    if (s.added) parts.push(`${s.added} ${s.added === 1 ? 'lugar novo' : 'lugares novos'}`);
    if (s.evalsMerged) parts.push(`${s.evalsMerged} ${s.evalsMerged === 1 ? 'avaliação juntada' : 'avaliações juntadas'}`);
    if (s.copied) parts.push(`${s.copied} ${s.copied === 1 ? 'cópia' : 'cópias'}`);
    if (s.replaced) parts.push(`${s.replaced} ${s.replaced === 1 ? 'lugar substituído' : 'lugares substituídos'}`);
    showToast(parts.length ? `Importado: ${parts.join(', ')}.` : 'Nada mudou: você já tinha tudo deste arquivo.');
    switchView('PLACES');
  }

  // ==========================================================================
  // BOAS-VINDAS: aparece para quem ainda não tem dados (primeira visita ou
  // conta do Google conectada pela primeira vez), apontando o lugar de exemplo
  // ==========================================================================

  const WELCOME_SEEN_KEY = 'bpf_uan_welcome_seen';

  function showWelcome(force = false) {
    if (!force && localStorage.getItem(WELCOME_SEEN_KEY)) return;
    if (!Store.getPlaces().some(p => p.isExample)) return;
    dom.modalGoogleDrive.classList.add('hidden');
    dom.modalGoogleDrive.classList.remove('flex');
    dom.modalWelcome.classList.remove('hidden');
    dom.modalWelcome.classList.add('flex');
  }

  function closeWelcome() {
    localStorage.setItem(WELCOME_SEEN_KEY, '1');
    dom.modalWelcome.classList.add('hidden');
    dom.modalWelcome.classList.remove('flex');
  }

  function init() {
    renderChecklistBlockTabs();
    parseUrlHash();
    attachEventListeners();
    window.addEventListener('hashchange', parseUrlHash);

    if (typeof GoogleDriveSync !== 'undefined') {
      GoogleDriveSync.onStatusChange(renderGoogleDriveStatus);
      renderGoogleDriveStatus();
    }
  }

  let isNavigating = false;
  let evalChartInstance = null;

  /**
   * Roteamento baseado em hash (#places, #place/:id, #eval/:id, #compare)
   */
  function parseUrlHash() {
    if (isNavigating) return;
    const hash = window.location.hash || '#places';

    if (hash.startsWith('#place/')) {
      const placeId = hash.replace('#place/', '');
      const place = Store.getPlace(placeId);
      if (place) {
        state.activePlaceId = placeId;
        switchView('PLACE_HISTORY');
        return;
      }
    } else if (hash.startsWith('#eval/')) {
      const evalId = hash.replace('#eval/', '');
      const found = Store.getEvaluation(evalId);
      if (found) {
        state.activePlaceId = found.place.id;
        state.activeEvalId = evalId;
        switchView('CHECKLIST');
        return;
      }
    } else if (hash === '#compare') {
      switchView('COMPARE');
      return;
    }

    // Padrão: Hub de Lugares
    switchView('PLACES');
  }

  function switchView(viewName, params = {}) {
    state.currentView = viewName;
    if (params.placeId) state.activePlaceId = params.placeId;
    if (params.evalId) state.activeEvalId = params.evalId;

    // Oculta todas as visões
    dom.viewPlacesList.classList.add('hidden');
    dom.viewPlaceHistory.classList.add('hidden');
    dom.viewChecklistWorkspace.classList.add('hidden');
    dom.viewComparative.classList.add('hidden');

    // Estilos da navbar
    dom.navBtnPlaces.className = 'px-3 py-1.5 rounded-lg transition text-slate-600 hover:text-slate-900 hover:bg-slate-100';
    dom.navBtnCompare.className = 'px-3 py-1.5 rounded-lg transition text-slate-600 hover:text-slate-900 hover:bg-slate-100';

    if (viewName === 'PLACES') {
      dom.viewPlacesList.classList.remove('hidden');
      dom.navBtnPlaces.className = 'px-3 py-1.5 rounded-lg transition bg-slate-100 text-slate-900 font-bold';
      if (window.location.hash !== '#places') {
        isNavigating = true;
        window.location.hash = '#places';
        setTimeout(() => { isNavigating = false; }, 60);
      }
      renderPlacesList();
    } else if (viewName === 'PLACE_HISTORY') {
      dom.viewPlaceHistory.classList.remove('hidden');
      const targetHash = `#place/${state.activePlaceId}`;
      if (window.location.hash !== targetHash) {
        isNavigating = true;
        window.location.hash = targetHash;
        setTimeout(() => { isNavigating = false; }, 60);
      }
      renderPlaceHistory();
    } else if (viewName === 'CHECKLIST') {
      dom.viewChecklistWorkspace.classList.remove('hidden');
      const targetHash = `#eval/${state.activeEvalId}`;
      if (window.location.hash !== targetHash) {
        isNavigating = true;
        window.location.hash = targetHash;
        setTimeout(() => { isNavigating = false; }, 60);
      }
      renderChecklistWorkspace();
    } else if (viewName === 'COMPARE') {
      dom.viewComparative.classList.remove('hidden');
      dom.navBtnCompare.className = 'px-3 py-1.5 rounded-lg transition bg-slate-100 text-slate-900 font-bold';
      if (window.location.hash !== '#compare') {
        isNavigating = true;
        window.location.hash = '#compare';
        setTimeout(() => { isNavigating = false; }, 60);
      }
      renderComparativeView();
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ==========================================================================
  // VIEW 1: HUB DE LUGARES (LISTA DE ESTABELECIMENTOS)
  // ==========================================================================

  function renderPlacesList() {
    const places = Store.getPlaces();
    const query = state.placeSearchQuery.toLowerCase().trim();

    dom.badgeTotalPlacesCount.textContent = `${places.length} ${places.length === 1 ? 'lugar cadastrado' : 'lugares cadastrados'}`;

    const filtered = places.filter(p => {
      if (!query) return true;
      const matchCode = (p.code || '').toLowerCase().includes(query);
      const matchName = (p.name || p.establishment || '').toLowerCase().includes(query);
      const matchLead = (p.technicalLead || '').toLowerCase().includes(query);
      const matchCat = (p.category || '').toLowerCase().includes(query);
      return matchCode || matchName || matchLead || matchCat;
    });

    dom.placesCardsContainer.innerHTML = '';

    if (filtered.length === 0) {
      dom.placesEmptyState.classList.remove('hidden');
      return;
    }
    dom.placesEmptyState.classList.add('hidden');

    filtered.forEach(place => {
      const card = document.createElement('div');
      card.className = 'interactive-card bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between transition';

      const evals = place.evaluations || [];
      const evalsCount = evals.length;

      // Avaliação mais recente
      const latestEval = evals[0] || null;
      let latestStats = null;
      if (latestEval) {
        latestStats = Calculator.calculate(latestEval.answers || {}, CHECKLIST_ITEMS, UAN_CATEGORIES, RDC_BLOCKS);
      }

      // Comparação temporal se houver mais de uma avaliação
      let evolutionHtml = '';
      if (evalsCount > 1) {
        const oldestEval = evals[evals.length - 1];
        const oldestStats = Calculator.calculate(oldestEval.answers || {}, CHECKLIST_ITEMS, UAN_CATEGORIES, RDC_BLOCKS);
        const diff = latestStats.adequacyPct - oldestStats.adequacyPct;
        const sign = diff >= 0 ? '+' : '';
        const isPositive = diff >= 0;

        evolutionHtml = `
          <div class="mt-2 text-xs flex items-center justify-between bg-slate-50 border border-slate-100 px-2.5 py-1.5 rounded-lg">
            <span class="text-slate-500 font-medium">Evolução no local:</span>
            <span class="font-bold font-mono ${isPositive ? 'text-emerald-700' : 'text-rose-700'}">
              <i class="fa-solid ${isPositive ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'} mr-1"></i>
              ${sign}${Calculator.formatNumber(diff, 1)}% (${Calculator.formatPct(oldestStats.adequacyPct)} → ${Calculator.formatPct(latestStats.adequacyPct)})
            </span>
          </div>
        `;
      }

      let groupBadgeHtml = '';
      if (latestStats) {
        const groupCode = latestStats.classification.code;
        const pctFormatted = Calculator.formatPct(latestStats.adequacyPct);
        if (groupCode === 'G1') {
          groupBadgeHtml = `<span class="badge-group-1 text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1"><i class="fa-solid fa-circle-check text-[11px]"></i>${latestStats.classification.group} • ${pctFormatted}</span>`;
        } else if (groupCode === 'G2') {
          groupBadgeHtml = `<span class="badge-group-2 text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1"><i class="fa-solid fa-triangle-exclamation text-[11px]"></i>${latestStats.classification.group} • ${pctFormatted}</span>`;
        } else if (groupCode === 'G3') {
          groupBadgeHtml = `<span class="badge-group-3 text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1"><i class="fa-solid fa-circle-xmark text-[11px]"></i>${latestStats.classification.group} • ${pctFormatted}</span>`;
        } else {
          groupBadgeHtml = `<span class="badge-group-pending text-xs font-bold px-2 py-0.5 rounded">Pendente</span>`;
        }
      } else {
        groupBadgeHtml = `<span class="badge-group-pending text-xs font-bold px-2 py-0.5 rounded">Sem avaliações</span>`;
      }

      card.innerHTML = `
        <div>
          <!-- Topo do Card -->
          <div class="flex items-start justify-between gap-3 mb-2.5">
            <div class="flex items-center gap-2">
              <span class="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">${place.code || 'UAN'}</span>
              ${place.isExample ? '<span class="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300" title="Dados fictícios para conhecer a plataforma. Pode excluir quando quiser.">Exemplo</span>' : ''}
              <span class="text-xs text-slate-500 font-semibold bg-slate-50 px-2 py-0.5 rounded border border-slate-100">${place.category || 'Alimentação Coletiva'}</span>
            </div>
            <div>${groupBadgeHtml}</div>
          </div>

          <!-- Nome do Lugar -->
          <h3 class="font-bold text-base text-slate-900 tracking-tight leading-snug line-clamp-1 mb-1">
            ${place.name || place.establishment}
          </h3>

          <div class="space-y-0.5 text-xs text-slate-500 mb-3">
            <p class="truncate"><i class="fa-regular fa-user text-[11px] text-slate-400 mr-1.5"></i>${place.technicalLead || 'Responsável Técnico não informado'}</p>
            <p class="truncate"><i class="fa-solid fa-location-dot text-[11px] text-slate-400 mr-1.5"></i>${place.address || 'Endereço não cadastrado'}</p>
          </div>

          <!-- Histórico / Status -->
          <div class="bg-slate-50/80 rounded-lg p-3 border border-slate-200 mb-2">
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="text-slate-500 font-medium">Avaliações realizadas:</span>
              <span class="font-bold text-slate-800 font-mono">${evalsCount} ${evalsCount === 1 ? 'inspeção' : 'inspeções'}</span>
            </div>
            <div class="flex items-center justify-between text-xs text-slate-500">
              <span>Última avaliação:</span>
              <span class="font-bold font-mono text-slate-700">${latestEval ? (latestEval.title + ' • ' + new Date(latestEval.date + 'T12:00:00').toLocaleDateString('pt-BR')) : 'Nenhuma'}</span>
            </div>
            ${evolutionHtml}
          </div>
        </div>

        <!-- Ações do Card -->
        <div class="flex items-center justify-between pt-3 border-t border-slate-100 mt-2">
          <div class="flex items-center gap-1">
            <button class="btn-card-edit-place p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded text-xs transition" data-id="${place.id}" title="Editar dados do lugar">
              <i class="fa-regular fa-pen-to-square"></i>
            </button>
            <button class="btn-card-delete-place p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded text-xs transition" data-id="${place.id}" title="Excluir lugar">
              <i class="fa-regular fa-trash-can"></i>
            </button>
          </div>

          <div class="flex items-center gap-2">
            <button class="btn-card-new-eval px-2.5 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-xs" data-id="${place.id}" title="Cadastrar nova avaliação neste lugar">
              <i class="fa-solid fa-plus text-[10px]"></i>
              <span>Nova Avaliação</span>
            </button>
            <button class="btn-open-place px-3 py-1.5 bg-slate-900 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-xs" data-id="${place.id}">
              <span>Ver Histórico</span>
              <i class="fa-solid fa-arrow-right text-[10px]"></i>
            </button>
          </div>
        </div>
      `;

      card.style.cursor = 'pointer';
      card.addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('input') || e.target.closest('select') || e.target.closest('a')) {
          return;
        }
        switchView('PLACE_HISTORY', { placeId: place.id });
      });

      dom.placesCardsContainer.appendChild(card);
      });

      // Eventos dos botões dos cards
      dom.placesCardsContainer.querySelectorAll('.btn-open-place').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = e.currentTarget.getAttribute('data-id');
          switchView('PLACE_HISTORY', { placeId: id });
        });
      });

      dom.placesCardsContainer.querySelectorAll('.btn-card-new-eval').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = e.currentTarget.getAttribute('data-id');
          openEvalModal(id, null);
        });
      });

      dom.placesCardsContainer.querySelectorAll('.btn-card-edit-place').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = e.currentTarget.getAttribute('data-id');
          const place = Store.getPlace(id);
          if (place) openPlaceModal(place);
        });
      });

      dom.placesCardsContainer.querySelectorAll('.btn-card-delete-place').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = e.currentTarget.getAttribute('data-id');
          const place = Store.getPlace(id);
          if (!place) return;
          if (confirm(`Tem certeza que deseja excluir o lugar "${place.code} - ${place.name}" e todas as suas avaliações?`)) {
            if (Store.deletePlace(id)) {
              renderPlacesList();
              showToast('Lugar excluído.');
            }
          }
        });
      });
    }

  // ==========================================================================
  // VIEW 2: HISTÓRICO DE AVALIAÇÕES DO LUGAR SELECIONADO
  // ==========================================================================

  function renderPlaceHistory() {
    const place = Store.getPlace(state.activePlaceId);
    if (!place) {
      switchView('PLACES');
      return;
    }

    dom.placeHistoryBadgeCode.textContent = place.code || 'UAN';
    dom.placeHistoryCategory.textContent = place.category || 'Alimentação Coletiva';
    dom.placeHistoryName.textContent = place.name || place.establishment;
    dom.placeHistoryLead.textContent = `Responsável Técnico (RT): ${place.technicalLead || 'Não informado'}`;
    dom.placeHistoryAddress.textContent = place.address || 'Endereço não cadastrado';

    const evals = place.evaluations || [];
    dom.placeHistoryEvalsCount.textContent = `${evals.length} ${evals.length === 1 ? 'avaliação registrada' : 'avaliações registradas'}`;

    // Caixa de evolução se houver múltiplas avaliações
    if (evals.length > 1) {
      const latestStats = Calculator.calculate(evals[0].answers || {});
      const oldestStats = Calculator.calculate(evals[evals.length - 1].answers || {});
      const diff = latestStats.adequacyPct - oldestStats.adequacyPct;
      const sign = diff >= 0 ? '+' : '';
      const isPositive = diff >= 0;

      dom.placeHistoryEvolutionBox.innerHTML = `
        <span class="text-slate-400 block text-[10px] font-semibold uppercase">Evolução Temporal</span>
        <div class="flex items-center gap-1.5 justify-end font-bold font-mono text-sm ${isPositive ? 'text-emerald-700' : 'text-rose-700'}">
          <i class="fa-solid ${isPositive ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'}"></i>
          <span>${sign}${Calculator.formatNumber(diff, 1)}%</span>
        </div>
        <span class="text-[11px] text-slate-500 block">De ${Calculator.formatPct(oldestStats.adequacyPct)} para ${Calculator.formatPct(latestStats.adequacyPct)}</span>
      `;
      dom.placeHistoryEvolutionBox.classList.remove('hidden');
    } else {
      dom.placeHistoryEvolutionBox.classList.add('hidden');
    }

    dom.evaluationsTimelineContainer.innerHTML = '';

    evals.forEach((evaluation, index) => {
      const stats = Calculator.calculate(evaluation.answers || {});
      const card = document.createElement('div');
      card.className = 'bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition hover:border-slate-300 interactive-card cursor-pointer';

      const isLatest = index === 0;
      const pctFormatted = Calculator.formatPct(stats.adequacyPct);
      const groupCode = stats.classification.code;

      let badgeHtml = '';
      if (groupCode === 'G1') {
        badgeHtml = `<span class="badge-group-1 text-xs font-bold px-2.5 py-1 rounded flex items-center gap-1"><i class="fa-solid fa-circle-check text-[11px]"></i>${stats.classification.group} • ${pctFormatted}</span>`;
      } else if (groupCode === 'G2') {
        badgeHtml = `<span class="badge-group-2 text-xs font-bold px-2.5 py-1 rounded flex items-center gap-1"><i class="fa-solid fa-triangle-exclamation text-[11px]"></i>${stats.classification.group} • ${pctFormatted}</span>`;
      } else if (groupCode === 'G3') {
        badgeHtml = `<span class="badge-group-3 text-xs font-bold px-2 py-1 rounded flex items-center gap-1"><i class="fa-solid fa-circle-xmark text-[11px]"></i>${stats.classification.group} • ${pctFormatted}</span>`;
      } else {
        badgeHtml = `<span class="badge-group-pending text-xs font-bold px-2.5 py-1 rounded">Pendente</span>`;
      }

      card.innerHTML = `
        <div class="space-y-1.5 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            ${isLatest ? `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-700 text-white">MAIS RECENTE</span>` : ''}
            <span class="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">${evaluation.type || 'AVALIAÇÃO'}</span>
            <span class="text-xs text-slate-500 font-mono font-medium">${evaluation.date ? new Date(evaluation.date + 'T12:00:00').toLocaleDateString('pt-BR') : '-'}</span>
          </div>

          <h4 class="font-extrabold text-base text-slate-900 tracking-tight">
            ${evaluation.title}
          </h4>

          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span><i class="fa-regular fa-user text-slate-400 mr-1"></i>${evaluation.evaluator || place.technicalLead || 'Avaliador não informado'}</span>
            <span><i class="fa-solid fa-list-check text-slate-400 mr-1"></i>${stats.answered}/${stats.totalItems} respondidos</span>
            <span class="font-mono text-rose-600 font-bold">${stats.nao} fora do padrão</span>
          </div>

          ${evaluation.notes ? `<p class="text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 mt-2 max-w-2xl italic"><i class="fa-regular fa-comment mr-1 text-slate-400"></i>${evaluation.notes}</p>` : ''}
        </div>

        <div class="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
          <div>${badgeHtml}</div>

          <div class="flex items-center gap-1.5">
            <button class="btn-timeline-edit p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded text-xs transition" data-eval-id="${evaluation.id}" title="Editar dados da avaliação">
              <i class="fa-regular fa-pen-to-square"></i>
            </button>
            <button class="btn-timeline-duplicate p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded text-xs transition" data-eval-id="${evaluation.id}" title="Duplicar para nova inspeção">
              <i class="fa-regular fa-copy"></i>
            </button>
            <button class="btn-timeline-print p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded text-xs transition" data-eval-id="${evaluation.id}" title="Imprimir relatório">
              <i class="fa-solid fa-print"></i>
            </button>
            <button class="btn-timeline-delete p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded text-xs transition" data-eval-id="${evaluation.id}" title="Excluir avaliação">
              <i class="fa-regular fa-trash-can"></i>
            </button>
            <button class="btn-timeline-open px-3.5 py-1.5 bg-slate-900 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-xs" data-eval-id="${evaluation.id}">
              <span>Abrir Checklist</span>
              <i class="fa-solid fa-arrow-right text-[10px]"></i>
            </button>
          </div>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('input') || e.target.closest('select') || e.target.closest('a')) {
          return;
        }
        switchView('CHECKLIST', { evalId: evaluation.id });
      });

      dom.evaluationsTimelineContainer.appendChild(card);
    });

    // Eventos na Linha do Tempo
    dom.evaluationsTimelineContainer.querySelectorAll('.btn-timeline-open').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const evalId = e.currentTarget.getAttribute('data-eval-id');
        switchView('CHECKLIST', { evalId });
      });
    });

    dom.evaluationsTimelineContainer.querySelectorAll('.btn-timeline-edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const evalId = e.currentTarget.getAttribute('data-eval-id');
        const found = Store.getEvaluation(evalId);
        if (found) openEvalModal(found.place.id, found.evaluation);
      });
    });

    dom.evaluationsTimelineContainer.querySelectorAll('.btn-timeline-duplicate').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const evalId = e.currentTarget.getAttribute('data-eval-id');
        const found = Store.getEvaluation(evalId);
        if (found) {
          const newEval = Store.createEvaluation(found.place.id, {
            title: `Reavaliação (${new Date().toLocaleDateString('pt-BR')})`,
            type: 'REAVALIACAO',
            date: new Date().toISOString().split('T')[0]
          }, evalId);
          showToast('Avaliação duplicada com respostas anteriores copiadas!');
          renderPlaceHistory();
        }
      });
    });

    dom.evaluationsTimelineContainer.querySelectorAll('.btn-timeline-print').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const evalId = e.currentTarget.getAttribute('data-eval-id');
        const found = Store.getEvaluation(evalId);
        if (found) printEvaluationReport(found.place, found.evaluation);
      });
    });

    dom.evaluationsTimelineContainer.querySelectorAll('.btn-timeline-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const evalId = e.currentTarget.getAttribute('data-eval-id');
        const found = Store.getEvaluation(evalId);
        if (!found) return;
        if (confirm(`Deseja excluir a avaliação "${found.evaluation.title}"?`)) {
          if (Store.deleteEvaluation(evalId)) {
            renderPlaceHistory();
            showToast('Avaliação excluída.');
          }
        }
      });
    });
  }

  // ==========================================================================
  // VIEW 3: AMBIENTE DE CHECKLIST DA AVALIAÇÃO ATIVA
  // ==========================================================================

  function renderChecklistWorkspace() {
    const found = Store.getEvaluation(state.activeEvalId);
    if (!found) {
      switchView('PLACES');
      return;
    }

    const { place, evaluation } = found;
    state.activePlaceId = place.id;

    const stats = Calculator.calculate(evaluation.answers || {});

    // Breadcrumb e Identificação
    dom.btnBackToPlaceText.textContent = `Voltar para histórico de [${place.code}] ${place.name}`;
    dom.evalBadgePlaceCode.textContent = place.code || 'UAN';
    dom.evalBadgeType.textContent = evaluation.type || 'AVALIAÇÃO';
    dom.evalDateFormatted.textContent = evaluation.date ? new Date(evaluation.date + 'T12:00:00').toLocaleDateString('pt-BR') : '-';
    dom.evalPlaceAndTitle.textContent = `${place.name} • ${evaluation.title}`;
    dom.evalLeadAndEvaluator.textContent = `Avaliador: ${evaluation.evaluator || place.technicalLead || 'Não informado'} | RT: ${place.technicalLead || 'Não informado'}`;

    // Popula seletor rápido com avaliações deste lugar
    populateQuickEvalSwitch(place, evaluation);

    // Scorecard
    dom.evalAdequacyPct.textContent = Calculator.formatPct(stats.adequacyPct);
    dom.evalSimRatio.textContent = `(${stats.sim}/${stats.applicable} válidos)`;

    dom.evalInadequacyPct.textContent = Calculator.formatPct(stats.inadequacyPct);
    dom.evalNaoRatio.textContent = `(${stats.nao} fora do padrão)`;

    dom.evalGroupBadge.textContent = stats.classification.group;
    dom.evalGroupBadge.className = `inline-flex items-center px-2.5 py-1 rounded text-xs font-bold border ${stats.classification.badgeClass}`;
    dom.evalGroupDesc.textContent = stats.classification.description;

    const answered = stats.answered;
    const total = stats.totalItems;
    const pct = Math.round(stats.completionPct);
    dom.evalCompletionText.textContent = `${answered}/${total} (${pct}%)`;
    dom.evalProgressBar.style.width = `${pct}%`;

    dom.evalSimCount.textContent = `${stats.sim} SIM`;
    dom.evalNaoCount.textContent = `${stats.nao} NÃO`;
    dom.evalNaCount.textContent = `${stats.na} NA`;
    dom.evalPendingCount.textContent = `${stats.pending} pendentes`;

    // 7 Blocos
    renderEvalBlocksGrid(stats);

    // Painel Gráfico Interativo
    renderEvalChart(stats, place, evaluation);

    // Checklist
    renderChecklist(evaluation.answers || {});
  }

  function populateQuickEvalSwitch(place, activeEval) {
    dom.selectQuickEvalSwitch.innerHTML = '';
    (place.evaluations || []).forEach(e => {
      const opt = document.createElement('option');
      opt.value = e.id;
      opt.textContent = `${e.title} (${e.date})`;
      if (e.id === activeEval.id) opt.selected = true;
      dom.selectQuickEvalSwitch.appendChild(opt);
    });
  }

  function renderEvalBlocksGrid(stats) {
    dom.evalBlockCardsGrid.innerHTML = '';

    UAN_CATEGORIES.forEach((cat, idx) => {
      const bStat = stats.categoryStats[cat.name] || { adequacyPct: 0, sim: 0, nao: 0, na: 0 };
      const card = document.createElement('div');
      const isSelected = state.checklistCategory === cat.name;

      card.className = `p-3 rounded-lg border transition cursor-pointer flex flex-col justify-between ${
        isSelected ? 'bg-emerald-50 border-emerald-500 shadow-xs' : 'bg-slate-50/60 hover:bg-slate-100 border-slate-200'
      }`;

      card.innerHTML = `
        <div>
          <div class="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1">
            <span>Bloco ${idx + 1}</span>
            <span class="font-mono text-emerald-700 text-xs font-extrabold">${Calculator.formatPct(bStat.adequacyPct)}</span>
          </div>
          <h4 class="text-xs font-bold text-slate-800 line-clamp-1 leading-tight mb-2">
            ${cat.shortName}
          </h4>
        </div>
        <div class="flex items-center justify-between text-[10px] text-slate-400 font-mono">
          <span>${bStat.sim} SIM • ${bStat.nao} NÃO</span>
          <span>${bStat.na} NA</span>
        </div>
      `;

      card.addEventListener('click', () => {
        state.checklistCategory = cat.name;
        updateChecklistTabsUi();
        const found = Store.getEvaluation(state.activeEvalId);
        if (found) {
          const s = Calculator.calculate(found.evaluation.answers || {});
          renderEvalBlocksGrid(s);
          renderChecklist(found.evaluation.answers || {});
        }
        document.getElementById('checklistItemsList').scrollIntoView({ behavior: 'smooth' });
      });

      dom.evalBlockCardsGrid.appendChild(card);
    });
  }

  // ==========================================================================
  // PAINEL GRÁFICO INTERATIVO DA AVALIAÇÃO
  // ==========================================================================

  function renderEvalChart(stats, place, currentEval) {
    if (!dom.evalChartCanvas) return;
    if (typeof Chart === 'undefined') {
      console.warn('Chart.js ainda não disponível.');
      return;
    }

    // Se estiver recolhido, oculta corpo do gráfico
    if (state.isChartCollapsed) {
      dom.chartContainerBody.classList.add('hidden');
      dom.iconChartCollapse.className = 'fa-solid fa-chevron-down text-[10px]';
      dom.textChartCollapse.textContent = 'Expandir';
    } else {
      dom.chartContainerBody.classList.remove('hidden');
      dom.iconChartCollapse.className = 'fa-solid fa-chevron-up text-[10px]';
      dom.textChartCollapse.textContent = 'Recolher';
    }

    // Configura botão de evolução temporal: só habilitado se a UAN possuir 2+ avaliações
    const evals = place?.evaluations || [];
    const hasMultipleEvals = evals.length >= 2;
    if (dom.btnChartEvolution) {
      if (!hasMultipleEvals) {
        dom.btnChartEvolution.disabled = true;
        dom.btnChartEvolution.classList.add('opacity-40', 'cursor-not-allowed');
        dom.btnChartEvolution.title = 'Requer ao menos 2 avaliações nesta UAN para traçar evolução temporal';
        if (state.activeChartType === 'evolution') {
          state.activeChartType = 'bar';
        }
      } else {
        dom.btnChartEvolution.disabled = false;
        dom.btnChartEvolution.classList.remove('opacity-40', 'cursor-not-allowed');
        dom.btnChartEvolution.title = 'Linha de Evolução Temporal neste Estabelecimento';
      }
    }

    // Atualiza classes ativas dos botões do tipo de gráfico
    document.querySelectorAll('.btn-chart-type').forEach(btn => {
      const type = btn.getAttribute('data-chart');
      if (type === state.activeChartType) {
        btn.className = 'btn-chart-type px-2.5 py-1 rounded font-bold transition active bg-slate-900 text-white';
      } else {
        btn.className = 'btn-chart-type px-2.5 py-1 rounded font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition';
      }
    });

    // Se o container estiver recolhido, não precisamos desenhar o canvas agora
    if (state.isChartCollapsed) {
      renderChartInsightsFooter(stats);
      return;
    }

    // Destrói instância anterior para evitar sobreposição ou vazamento de memória
    if (evalChartInstance) {
      evalChartInstance.destroy();
      evalChartInstance = null;
    }

    const ctx = dom.evalChartCanvas.getContext('2d');

    // Configurações globais de tipografia
    Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
    Chart.defaults.color = '#475569';

    let chartConfig = null;

    if (state.activeChartType === 'bar') {
      const labels = UAN_CATEGORIES.map(c => c.shortName);
      const values = UAN_CATEGORIES.map(c => {
        const catStat = stats.categoryStats[c.name];
        return catStat ? parseFloat(catStat.adequacyPct.toFixed(1)) : 0;
      });

      // Cores por grupo da ANVISA: >=76% Verde (G1), 51-75% Âmbar (G2), <51% Vermelho (G3)
      const bgColors = values.map(v => {
        if (v >= 76) return '#059669'; // Emerald
        if (v >= 51) return '#d97706'; // Amber
        return '#e11d48'; // Rose
      });

      const borderColors = values.map(v => {
        if (v >= 76) return '#047857';
        if (v >= 51) return '#b45309';
        return '#be123c';
      });

      chartConfig = {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Adequação (%)',
            data: values,
            backgroundColor: bgColors,
            borderColor: borderColors,
            borderWidth: 1.5,
            borderRadius: 6,
            barThickness: 28,
            maxBarThickness: 38
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0f172a',
              titleFont: { size: 12, weight: 'bold' },
              bodyFont: { size: 12 },
              padding: 10,
              cornerRadius: 8,
              callbacks: {
                label: function(context) {
                  const val = context.parsed.y;
                  let grp = 'G3 - Ruim (0-50%)';
                  if (val >= 76) grp = 'G1 - Bom (76-100%)';
                  else if (val >= 51) grp = 'G2 - Regular (51-75%)';
                  return [` Adequação: ${val.toFixed(1)}%`, ` Classificação: ${grp}`];
                }
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 100,
              ticks: {
                callback: (val) => `${val}%`,
                stepSize: 25,
                font: { size: 11, family: "'JetBrains Mono', monospace" }
              },
              grid: { color: '#f1f5f9' }
            },
            x: {
              grid: { display: false },
              ticks: {
                font: { size: 11, weight: '600' }
              }
            }
          }
        }
      };
    } else if (state.activeChartType === 'radar') {
      const labels = UAN_CATEGORIES.map(c => c.shortName);
      const values = UAN_CATEGORIES.map(c => {
        const catStat = stats.categoryStats[c.name];
        return catStat ? parseFloat(catStat.adequacyPct.toFixed(1)) : 0;
      });

      chartConfig = {
        type: 'radar',
        data: {
          labels,
          datasets: [
            {
              label: 'Adequação Atual da UAN (%)',
              data: values,
              backgroundColor: 'rgba(5, 150, 105, 0.22)',
              borderColor: '#059669',
              borderWidth: 2,
              pointBackgroundColor: '#059669',
              pointBorderColor: '#ffffff',
              pointHoverRadius: 6,
              pointRadius: 4
            },
            {
              label: 'Meta Mínima Grupo 1 (76%)',
              data: Array(labels.length).fill(76),
              borderColor: 'rgba(16, 185, 129, 0.65)',
              borderWidth: 1.5,
              borderDash: [5, 4],
              backgroundColor: 'transparent',
              pointRadius: 0
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: {
                boxWidth: 14,
                font: { size: 11, weight: 'bold' }
              }
            },
            tooltip: {
              backgroundColor: '#0f172a',
              cornerRadius: 8,
              padding: 10,
              callbacks: {
                label: (ctx) => ` ${ctx.dataset.label}: ${ctx.raw}%`
              }
            }
          },
          scales: {
            r: {
              min: 0,
              max: 100,
              ticks: {
                stepSize: 25,
                callback: (val) => `${val}%`,
                backdropColor: 'transparent',
                font: { size: 10, family: "'JetBrains Mono', monospace" }
              },
              grid: { color: '#e2e8f0' },
              angleLines: { color: '#e2e8f0' },
              pointLabels: {
                font: { size: 11, weight: '600' },
                color: '#1e293b'
              }
            }
          }
        }
      };
    } else if (state.activeChartType === 'pie' || state.activeChartType === 'donut') {
      const labels = ['Conforme (SIM)', 'Não Conforme (NÃO)'];
      const applicable = stats.applicable || 0; // Itens válidos: SIM + NÃO
      const dataValues = applicable > 0 ? [stats.sim, stats.nao] : [0, 0];

      chartConfig = {
        type: 'pie',
        data: {
          labels,
          datasets: [{
            data: dataValues,
            backgroundColor: [
              '#059669', // Verde Esmeralda (Conforme)
              '#e11d48'  // Vermelho Carmesim (Não Conforme)
            ],
            borderColor: '#ffffff',
            borderWidth: 2,
            hoverOffset: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
              labels: {
                boxWidth: 14,
                font: { size: 12, weight: '600' },
                padding: 12,
                generateLabels: function(chart) {
                  if (applicable === 0) {
                    return [{
                      text: 'Sem respostas válidas ainda',
                      fillStyle: '#94a3b8',
                      hidden: false,
                      index: 0
                    }];
                  }
                  const simPct = Calculator.formatPct(stats.adequacyPct);
                  const naoPct = Calculator.formatPct(stats.inadequacyPct);
                  return [
                    {
                      text: `Conforme (SIM): ${stats.sim} (${simPct})`,
                      fillStyle: '#059669',
                      hidden: false,
                      index: 0
                    },
                    {
                      text: `Não Conforme (NÃO): ${stats.nao} (${naoPct})`,
                      fillStyle: '#e11d48',
                      hidden: false,
                      index: 1
                    }
                  ];
                }
              }
            },
            tooltip: {
              backgroundColor: '#0f172a',
              cornerRadius: 8,
              padding: 10,
              callbacks: {
                label: function(ctx) {
                  if (applicable === 0) return ' Sem dados válidos';
                  const isSim = ctx.dataIndex === 0;
                  const count = isSim ? stats.sim : stats.nao;
                  const pct = isSim ? Calculator.formatPct(stats.adequacyPct) : Calculator.formatPct(stats.inadequacyPct);
                  return ` ${ctx.label}: ${count} de ${applicable} válidos (${pct})`;
                }
              }
            }
          }
        }
      };
    } else if (state.activeChartType === 'evolution') {
      const sortedEvals = [...(place?.evaluations || [])].sort((a, b) => new Date(a.date) - new Date(b.date));
      const labels = sortedEvals.map(e => {
        const dStr = e.date ? new Date(e.date + 'T12:00:00').toLocaleDateString('pt-BR') : '';
        return `${e.title} (${dStr})`;
      });

      const dataValues = sortedEvals.map(e => {
        const s = Calculator.calculate(e.answers || {});
        return parseFloat(s.adequacyPct.toFixed(1));
      });

      const pointColors = dataValues.map(v => {
        if (v >= 76) return '#059669';
        if (v >= 51) return '#d97706';
        return '#e11d48';
      });

      chartConfig = {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Adequação da UAN (%)',
              data: dataValues,
              borderColor: '#059669',
              backgroundColor: 'rgba(5, 150, 105, 0.12)',
              borderWidth: 2.5,
              fill: true,
              tension: 0.25,
              pointBackgroundColor: pointColors,
              pointBorderColor: '#ffffff',
              pointBorderWidth: 2,
              pointRadius: 6,
              pointHoverRadius: 8
            },
            {
              label: 'Meta Grupo 1 (76%)',
              data: Array(labels.length).fill(76),
              borderColor: 'rgba(16, 185, 129, 0.7)',
              borderWidth: 1.5,
              borderDash: [5, 4],
              backgroundColor: 'transparent',
              pointRadius: 0
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
              labels: {
                boxWidth: 14,
                font: { size: 11, weight: 'bold' }
              }
            },
            tooltip: {
              backgroundColor: '#0f172a',
              cornerRadius: 8,
              padding: 10,
              callbacks: {
                label: function(ctx) {
                  return ` ${ctx.dataset.label}: ${ctx.raw}%`;
                }
              }
            }
          },
          scales: {
            y: {
              min: 0,
              max: 100,
              ticks: {
                stepSize: 20,
                callback: (val) => `${val}%`,
                font: { size: 11, family: "'JetBrains Mono', monospace" }
              },
              grid: { color: '#f1f5f9' }
            },
            x: {
              grid: { display: false },
              ticks: { font: { size: 11, weight: '600' } }
            }
          }
        }
      };
    }

    if (chartConfig) {
      evalChartInstance = new Chart(ctx, chartConfig);
    }

    renderChartInsightsFooter(stats);
  }

  function renderChartInsightsFooter(stats) {
    if (!dom.chartInsightsFooter) return;

    if (state.activeChartType === 'pie' || state.activeChartType === 'donut') {
      const applicable = stats.applicable || 0;
      const sim = stats.sim || 0;
      const nao = stats.nao || 0;
      const na = stats.na || 0;
      const simPct = Calculator.formatPct(stats.adequacyPct);
      const naoPct = Calculator.formatPct(stats.inadequacyPct);

      dom.chartInsightsFooter.innerHTML = `
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-bold text-slate-800">Situação Geral de Conformidade:</span>
          <span class="text-emerald-700 font-semibold"><i class="fa-solid fa-circle-check mr-1"></i>${sim} Conformes (${simPct})</span>
          <span>•</span>
          <span class="text-rose-700 font-semibold"><i class="fa-solid fa-circle-xmark mr-1"></i>${nao} Não Conformes (${naoPct})</span>
        </div>
        <div class="text-[11px] text-slate-400 font-mono mt-1 sm:mt-0">
          Base RDC 275/2002: ${applicable} válidos (${na} NAs desconsiderados da porcentagem)
        </div>
      `;
      return;
    }

    const blockEntries = Object.entries(stats.categoryStats || {});
    if (blockEntries.length === 0) {
      dom.chartInsightsFooter.innerHTML = '';
      return;
    }

    let minBlock = null;
    let maxBlock = null;

    blockEntries.forEach(([name, b]) => {
      if (!minBlock || b.adequacyPct < minBlock.adequacyPct) {
        minBlock = b;
      }
      if (!maxBlock || b.adequacyPct > maxBlock.adequacyPct) {
        maxBlock = b;
      }
    });

    let insightHtml = '';
    if (minBlock && minBlock.adequacyPct < 76) {
      insightHtml += `
        <div class="flex items-center gap-1.5 text-rose-700 font-medium">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <span><strong>Atenção Corretiva:</strong> "${minBlock.shortName || minBlock.name}" está com ${Calculator.formatPct(minBlock.adequacyPct)} (${minBlock.nao} itens não conformes).</span>
        </div>
      `;
    } else {
      insightHtml += `
        <div class="flex items-center gap-1.5 text-emerald-700 font-medium">
          <i class="fa-solid fa-circle-check"></i>
          <span><strong>Excelente Conformidade:</strong> Todos os 7 blocos atendem ao patamar do Grupo 1 (≥76%).</span>
        </div>
      `;
    }

    if (maxBlock && maxBlock.name !== minBlock?.name) {
      insightHtml += `
        <div class="text-slate-500 font-medium mt-1 sm:mt-0">
          <span><i class="fa-solid fa-star text-amber-500 mr-1"></i>Maior índice: <strong>${maxBlock.shortName || maxBlock.name}</strong> (${Calculator.formatPct(maxBlock.adequacyPct)})</span>
        </div>
      `;
    }

    dom.chartInsightsFooter.innerHTML = insightHtml;
  }

  function renderChecklistBlockTabs() {
    dom.blockTabsContainer.innerHTML = '';

    const btnAll = document.createElement('button');
    btnAll.className = 'btn-tab px-3 py-1.5 rounded-lg font-bold border transition whitespace-nowrap active bg-slate-900 text-white border-slate-900';
    btnAll.setAttribute('data-cat', 'ALL');
    btnAll.textContent = 'Todos (164)';
    dom.blockTabsContainer.appendChild(btnAll);

    UAN_CATEGORIES.forEach((cat, index) => {
      const btn = document.createElement('button');
      btn.className = 'btn-tab px-3 py-1.5 rounded-lg font-semibold border transition whitespace-nowrap bg-white text-slate-700 border-slate-300 hover:bg-slate-50';
      btn.setAttribute('data-cat', cat.name);
      btn.textContent = `${index + 1}. ${cat.shortName}`;
      dom.blockTabsContainer.appendChild(btn);
    });

    dom.blockTabsContainer.querySelectorAll('.btn-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        state.checklistCategory = e.currentTarget.getAttribute('data-cat');
        updateChecklistTabsUi();
        const found = Store.getEvaluation(state.activeEvalId);
        if (found) {
          const s = Calculator.calculate(found.evaluation.answers || {});
          renderEvalBlocksGrid(s);
          renderChecklist(found.evaluation.answers || {});
        }
      });
    });
  }

  function updateChecklistTabsUi() {
    dom.blockTabsContainer.querySelectorAll('.btn-tab').forEach(t => {
      if (t.getAttribute('data-cat') === state.checklistCategory) {
        t.className = 'btn-tab px-3 py-1.5 rounded-lg font-bold border transition whitespace-nowrap active bg-slate-900 text-white border-slate-900';
      } else {
        t.className = 'btn-tab px-3 py-1.5 rounded-lg font-semibold border transition whitespace-nowrap bg-white text-slate-700 border-slate-300 hover:bg-slate-50';
      }
    });
  }

  function renderChecklist(answers = {}) {
    dom.checklistItemsList.innerHTML = '';
    const query = state.checklistSearchQuery.toLowerCase().trim();
    const catFilter = state.checklistCategory;
    const statusFilter = state.checklistStatus;

    const visibleItems = CHECKLIST_ITEMS.filter(item => {
      if (catFilter !== 'ALL' && item.uan_category !== catFilter) return false;

      const resp = answers[item.id];
      if (statusFilter === 'SIM' && resp !== 'SIM') return false;
      if (statusFilter === 'NAO' && resp !== 'NAO') return false;
      if (statusFilter === 'NA' && resp !== 'NA') return false;
      if (statusFilter === 'PENDING' && resp) return false;

      if (query) {
        const matchId = item.id.toLowerCase().includes(query);
        const matchText = item.text.toLowerCase().includes(query);
        if (!matchId && !matchText) return false;
      }

      return true;
    });

    dom.filteredItemsCount.textContent = `${visibleItems.length} itens`;

    if (visibleItems.length === 0) {
      dom.checklistItemsList.innerHTML = `
        <div class="py-12 text-center text-slate-400 text-xs">
          Nenhuma pergunta encontrada para os filtros selecionados.
        </div>
      `;
      return;
    }

    visibleItems.forEach(item => {
      const resp = answers[item.id];
      const obs = answers[`${item.id}_obs`] || '';
      const hasObs = obs.trim().length > 0;

      const itemRow = document.createElement('div');
      itemRow.className = 'py-3 px-4 hover:bg-slate-50/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs';
      itemRow.setAttribute('data-id', item.id);

      itemRow.innerHTML = `
        <div class="flex-1 pr-2">
          <div class="flex items-center gap-2 mb-1">
            <span class="font-mono font-bold text-slate-800 text-[11px] bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">${item.id}</span>
            <span class="text-[11px] text-slate-400 font-medium">${item.uan_category}</span>
          </div>
          <p class="text-xs text-slate-800 leading-relaxed">${item.text}</p>
          ${hasObs ? `<p class="text-[11px] text-amber-800 bg-amber-50/60 border border-amber-200 px-2 py-1 rounded mt-1.5 font-medium"><i class="fa-regular fa-comment-dots mr-1"></i>${obs}</p>` : ''}
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <button class="btn-choice btn-choice-sim px-3 py-1.5 rounded-lg font-bold border text-xs ${
            resp === 'SIM' ? 'active' : 'bg-white text-emerald-800 border-slate-300 hover:bg-emerald-50'
          }" data-id="${item.id}" data-val="SIM">
            SIM
          </button>
          <button class="btn-choice btn-choice-nao px-3 py-1.5 rounded-lg font-bold border text-xs ${
            resp === 'NAO' ? 'active' : 'bg-white text-rose-800 border-slate-300 hover:bg-rose-50'
          }" data-id="${item.id}" data-val="NAO">
            NÃO
          </button>
          <button class="btn-choice btn-choice-na px-2.5 py-1.5 rounded-lg font-bold border text-xs ${
            resp === 'NA' ? 'active' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
          }" data-id="${item.id}" data-val="NA">
            NA
          </button>
          <button class="btn-note p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded text-xs ml-1" data-id="${item.id}" title="Adicionar evidência ou observação">
            <i class="fa-regular fa-pen-to-square"></i>
          </button>
        </div>
      `;

      dom.checklistItemsList.appendChild(itemRow);
    });

    // Eventos dos botões de resposta
    dom.checklistItemsList.querySelectorAll('.btn-choice').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const val = e.currentTarget.getAttribute('data-val');
        Store.setAnswer(state.activeEvalId, id, val);
        
        const found = Store.getEvaluation(state.activeEvalId);
        if (found) {
          const stats = Calculator.calculate(found.evaluation.answers || {});
          
          dom.evalAdequacyPct.textContent = Calculator.formatPct(stats.adequacyPct);
          dom.evalSimRatio.textContent = `(${stats.sim}/${stats.applicable} válidos)`;
          dom.evalInadequacyPct.textContent = Calculator.formatPct(stats.inadequacyPct);
          dom.evalNaoRatio.textContent = `(${stats.nao} fora do padrão)`;

          dom.evalGroupBadge.textContent = stats.classification.group;
          dom.evalGroupBadge.className = `inline-flex items-center px-2.5 py-1 rounded text-xs font-bold border ${stats.classification.badgeClass}`;

          dom.evalCompletionText.textContent = `${stats.answered}/${stats.totalItems} (${Math.round(stats.completionPct)}%)`;
          dom.evalProgressBar.style.width = `${Math.round(stats.completionPct)}%`;

          dom.evalSimCount.textContent = `${stats.sim} SIM`;
          dom.evalNaoCount.textContent = `${stats.nao} NÃO`;
          dom.evalNaCount.textContent = `${stats.na} NA`;
          dom.evalPendingCount.textContent = `${stats.pending} pendentes`;

          renderEvalBlocksGrid(stats);
          renderEvalChart(stats, found.place, found.evaluation);
          updateSingleItemButtons(id, found.evaluation.answers);
        }
      });
    });

    // Observações
    dom.checklistItemsList.querySelectorAll('.btn-note').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        const found = Store.getEvaluation(state.activeEvalId);
        const currentObs = found?.evaluation?.answers?.[`${id}_obs`] || '';
        const newObs = prompt('Observação / Evidência para este item:', currentObs);
        if (newObs !== null) {
          Store.setAnswer(state.activeEvalId, id, found?.evaluation?.answers?.[id], newObs.trim());
          const reloaded = Store.getEvaluation(state.activeEvalId);
          renderChecklist(reloaded.evaluation.answers || {});
          showToast('Observação salva.');
        }
      });
    });
  }

  function updateSingleItemButtons(itemId, answers) {
    const row = dom.checklistItemsList.querySelector(`[data-id="${itemId}"]`);
    if (!row) return;

    const resp = answers[itemId];
    const btnSim = row.querySelector('[data-val="SIM"]');
    const btnNao = row.querySelector('[data-val="NAO"]');
    const btnNa = row.querySelector('[data-val="NA"]');

    btnSim.className = `btn-choice btn-choice-sim px-3 py-1.5 rounded-lg font-bold border text-xs ${
      resp === 'SIM' ? 'active' : 'bg-white text-emerald-800 border-slate-300 hover:bg-emerald-50'
    }`;
    btnNao.className = `btn-choice btn-choice-nao px-3 py-1.5 rounded-lg font-bold border text-xs ${
      resp === 'NAO' ? 'active' : 'bg-white text-rose-800 border-slate-300 hover:bg-rose-50'
    }`;
    btnNa.className = `btn-choice btn-choice-na px-2.5 py-1.5 rounded-lg font-bold border text-xs ${
      resp === 'NA' ? 'active' : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
    }`;
  }

  // ==========================================================================
  // VIEW 4: MATRIZ COMPARATIVA (TEMPORAL OU MULTI-LUGAR)
  // ==========================================================================

  function renderComparativeView() {
    const allFlat = Store.getAllEvaluationsFlat();

    // Se nenhuma avaliação estiver selecionada para comparação, seleciona todas por padrão
    if (state.comparedEvalIds.size === 0) {
      allFlat.forEach(e => state.comparedEvalIds.add(e.evalId));
    }

    renderComparativeCheckboxes();
    renderComparativeTable();
  }

  function renderComparativeCheckboxes() {
    const places = Store.getPlaces();
    dom.compareEvaluationsGroupedContainer.innerHTML = '';

    places.forEach(place => {
      const placeBlock = document.createElement('div');
      placeBlock.className = 'p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2';

      placeBlock.innerHTML = `
        <div class="flex items-center justify-between border-b border-slate-200 pb-1.5">
          <span class="font-bold text-xs text-slate-800 flex items-center gap-1.5">
            <span class="font-mono bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded text-[11px]">${place.code || 'UAN'}</span>
            <span>${place.name || place.establishment}</span>
          </span>
          <span class="text-[11px] text-slate-400 font-mono">${(place.evaluations || []).length} avaliações</span>
        </div>
        <div class="flex flex-wrap items-center gap-2" id="chkGroup_${place.id}"></div>
      `;

      const chkGroup = placeBlock.querySelector(`#chkGroup_${place.id}`);

      (place.evaluations || []).forEach(evaluation => {
        const isChecked = state.comparedEvalIds.has(evaluation.id);
        const label = document.createElement('label');
        label.className = `px-2.5 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition ${
          isChecked ? 'bg-emerald-50 text-emerald-900 border-emerald-400' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
        }`;

        label.innerHTML = `
          <input type="checkbox" class="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600 h-3.5 w-3.5 cursor-pointer" ${isChecked ? 'checked' : ''} data-eval-id="${evaluation.id}">
          <span>${evaluation.title} (${evaluation.date})</span>
        `;

        label.querySelector('input').addEventListener('change', (e) => {
          const evalId = e.target.getAttribute('data-eval-id');
          if (e.target.checked) {
            state.comparedEvalIds.add(evalId);
          } else {
            if (state.comparedEvalIds.size <= 1) {
              alert('Mantenha pelo menos uma avaliação selecionada para a tabela.');
              e.target.checked = true;
              return;
            }
            state.comparedEvalIds.delete(evalId);
          }
          renderComparativeCheckboxes();
          renderComparativeTable();
        });

        chkGroup.appendChild(label);
      });

      dom.compareEvaluationsGroupedContainer.appendChild(placeBlock);
    });
  }

  function renderComparativeTable() {
    const allFlat = Store.getAllEvaluationsFlat();
    const evalsToCompare = allFlat.filter(e => state.comparedEvalIds.has(e.evalId));

    const theadTr = dom.tableUanComparative.querySelector('thead tr');
    const tfootTrTotal = dom.tableUanComparative.querySelector('tfoot tr:first-child');
    const tfootTrGroup = dom.tableUanComparative.querySelector('tfoot tr:last-child');

    while (theadTr.children.length > 1) theadTr.removeChild(theadTr.lastChild);
    while (tfootTrTotal.children.length > 1) tfootTrTotal.removeChild(tfootTrTotal.lastChild);
    while (tfootTrGroup.children.length > 1) tfootTrGroup.removeChild(tfootTrGroup.lastChild);

    // Cabeçalho das Colunas
    evalsToCompare.forEach(item => {
      const th = document.createElement('th');
      th.className = 'py-3 px-3 text-center border-l border-slate-300 font-extrabold text-xs sm:text-sm';
      th.innerHTML = `
        <button class="btn-th-eval font-extrabold text-emerald-800 hover:underline block mx-auto leading-tight" data-eval-id="${item.evalId}" title="Clique para abrir esta avaliação">
          <span class="block font-mono text-[11px] text-slate-500">${item.placeCode}</span>
          <span>${item.evalTitle}</span>
          <span class="block font-mono text-[10px] text-slate-400 font-normal">${item.evalDate}</span>
        </button>
      `;
      theadTr.appendChild(th);
    });

    const statsList = evalsToCompare.map(item => ({
      item,
      stats: Calculator.calculate(item.answers || {})
    }));

    // 7 Linhas dos Blocos
    dom.comparativeTableBody.innerHTML = '';
    UAN_CATEGORIES.forEach(cat => {
      const tr = document.createElement('tr');
      tr.className = 'hover:bg-emerald-50/50 cursor-pointer transition border-b border-slate-200';
      tr.setAttribute('title', `Clique para abrir o bloco "${cat.name}"`);

      const tdName = document.createElement('td');
      tdName.className = 'py-2 px-4 font-semibold text-slate-800';
      tdName.textContent = cat.name;
      tr.appendChild(tdName);

      statsList.forEach(({ stats }) => {
        const tdVal = document.createElement('td');
        tdVal.className = 'py-2 px-3 text-center font-bold border-l border-slate-200 font-mono';
        const bStat = stats.categoryStats[cat.name];
        const val = bStat ? bStat.adequacyPct : 0;
        tdVal.textContent = Calculator.formatNumber(val, 1);
        tr.appendChild(tdVal);
      });

      dom.comparativeTableBody.appendChild(tr);
    });

    // Linha Total
    statsList.forEach(({ stats }) => {
      const tdTotal = document.createElement('td');
      tdTotal.className = 'py-2.5 px-3 text-center font-black border-l border-slate-300 text-sm text-emerald-800 font-mono';
      tdTotal.textContent = Calculator.formatNumber(stats.adequacyPct, 1);
      tfootTrTotal.appendChild(tdTotal);

      const tdGroup = document.createElement('td');
      tdGroup.className = 'py-2 px-3 text-center font-bold border-l border-slate-200 text-xs text-slate-700';
      tdGroup.textContent = stats.classification.group;
      tfootTrGroup.appendChild(tdGroup);
    });

    dom.tableUanComparative.querySelectorAll('.btn-th-eval').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const evalId = e.currentTarget.getAttribute('data-eval-id');
        switchView('CHECKLIST', { evalId });
      });
    });
  }

  // ==========================================================================
  // MODAIS & IMPRESSÃO
  // ==========================================================================

  function openPlaceModal(placeToEdit = null) {
    if (placeToEdit) {
      dom.modalPlaceTitle.textContent = `Editar Lugar: ${placeToEdit.code || 'UAN'}`;
      dom.formPlaceId.value = placeToEdit.id;
      dom.formPlaceCode.value = placeToEdit.code || '';
      dom.formPlaceName.value = placeToEdit.name || placeToEdit.establishment || '';
      dom.formPlaceCategory.value = placeToEdit.category || 'Hospitalar / Cozinha Central';
      dom.formPlaceLead.value = placeToEdit.technicalLead || '';
      dom.formPlaceAddress.value = placeToEdit.address || '';
      dom.btnDeletePlace.classList.remove('hidden');
    } else {
      dom.modalPlaceTitle.textContent = 'Cadastrar Novo Lugar';
      dom.formPlaceId.value = '';
      dom.formPlaceCode.value = `UAN ${String.fromCharCode(65 + (Store.getPlaces().length % 26))}`;
      dom.formPlaceName.value = '';
      dom.formPlaceCategory.value = 'Hospitalar / Cozinha Central';
      dom.formPlaceLead.value = '';
      dom.formPlaceAddress.value = '';
      dom.btnDeletePlace.classList.add('hidden');
    }

    dom.modalPlaceForm.classList.remove('hidden');
    dom.modalPlaceForm.classList.add('flex');
    dom.formPlaceCode.focus();
  }

  function closePlaceModal() {
    dom.modalPlaceForm.classList.add('hidden');
    dom.modalPlaceForm.classList.remove('flex');
  }

  function openEvalModal(placeId, evalToEdit = null) {
    const place = Store.getPlace(placeId);
    if (!place) return;

    dom.formEvalPlaceId.value = placeId;

    if (evalToEdit) {
      dom.modalEvalTitle.textContent = `Editar Avaliação em ${place.code}`;
      dom.formEvalId.value = evalToEdit.id;
      dom.formEvalTitleText.value = evalToEdit.title;
      dom.formEvalDate.value = evalToEdit.date || new Date().toISOString().split('T')[0];
      dom.formEvalType.value = evalToEdit.type || 'DIAGNOSTICO';
      dom.formEvalEvaluator.value = evalToEdit.evaluator || place.technicalLead || '';
      dom.formEvalNotes.value = evalToEdit.notes || '';
      dom.boxCloneFromPrevious.classList.add('hidden');
      dom.btnDeleteEval.classList.remove('hidden');
    } else {
      const evalCount = (place.evaluations || []).length;
      dom.modalEvalTitle.textContent = `Nova Avaliação em [${place.code}] ${place.name}`;
      dom.formEvalId.value = '';
      dom.formEvalTitleText.value = evalCount === 0 ? 'Diagnóstico Inicial de BPF' : `Reavaliação #${evalCount + 1}`;
      dom.formEvalDate.value = new Date().toISOString().split('T')[0];
      dom.formEvalType.value = evalCount === 0 ? 'DIAGNOSTICO' : 'REAVALIACAO';
      dom.formEvalEvaluator.value = place.technicalLead || '';
      dom.formEvalNotes.value = '';
      dom.btnDeleteEval.classList.add('hidden');

      if (evalCount > 0) {
        dom.boxCloneFromPrevious.classList.remove('hidden');
        dom.chkCloneAnswers.checked = true;
      } else {
        dom.boxCloneFromPrevious.classList.add('hidden');
      }
    }

    dom.modalEvalForm.classList.remove('hidden');
    dom.modalEvalForm.classList.add('flex');
    dom.formEvalTitleText.focus();
  }

  function closeEvalModal() {
    dom.modalEvalForm.classList.add('hidden');
    dom.modalEvalForm.classList.remove('flex');
  }

  function printEvaluationReport(place, evaluation) {
    const stats = Calculator.calculate(evaluation.answers || {});

    dom.printEstablishment.textContent = place.name || place.establishment || '-';
    dom.printCode.textContent = place.code || 'UAN';
    dom.printEvalTitle.textContent = evaluation.title;
    dom.printDate.textContent = evaluation.date ? new Date(evaluation.date + 'T12:00:00').toLocaleDateString('pt-BR') : '-';
    dom.printTechnicalLead.textContent = place.technicalLead || '-';
    dom.printEvaluator.textContent = evaluation.evaluator || place.technicalLead || '-';
    dom.printSignLead.textContent = place.technicalLead || 'Nutricionista Responsável Técnico';

    dom.printAdequacy.textContent = Calculator.formatPct(stats.adequacyPct);
    dom.printInadequacy.textContent = Calculator.formatPct(stats.inadequacyPct);
    dom.printGroup.textContent = stats.classification.group;

    dom.printBlocksTableBody.innerHTML = '';
    Object.values(stats.categoryStats).forEach(b => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="border border-black p-1 font-medium">${b.name}</td>
        <td class="border border-black p-1 text-center font-mono">${b.sim}</td>
        <td class="border border-black p-1 text-center font-mono">${b.nao}</td>
        <td class="border border-black p-1 text-center font-mono">${b.na}</td>
        <td class="border border-black p-1 text-center font-bold font-mono">${Calculator.formatPct(b.adequacyPct)}</td>
      `;
      dom.printBlocksTableBody.appendChild(tr);
    });

    dom.printNonConformitiesList.innerHTML = '';
    if (stats.nonConformities.length === 0) {
      dom.printNonConformitiesList.innerHTML = '<p class="italic text-slate-500">Nenhum item não conforme registrado nesta avaliação.</p>';
    } else {
      stats.nonConformities.forEach(nc => {
        const div = document.createElement('div');
        div.className = 'py-0.5';
        div.innerHTML = `• <strong>${nc.id}</strong>: ${nc.text} ${nc.observation ? `<em class="text-slate-600">(${nc.observation})</em>` : ''}`;
        dom.printNonConformitiesList.appendChild(div);
      });
    }

    window.print();
  }

  // ==========================================================================
  // EVENT LISTENERS GLOBAIS
  // ==========================================================================

  function attachEventListeners() {
    // Top Bar Links
    dom.navLogo.addEventListener('click', (e) => {
      e.preventDefault();
      switchView('PLACES');
    });

    dom.navBtnPlaces.addEventListener('click', () => switchView('PLACES'));
    dom.navBtnCompare.addEventListener('click', () => switchView('COMPARE'));

    dom.btnBackToPlaces.addEventListener('click', () => switchView('PLACES'));
    dom.btnBackToPlaceHistory.addEventListener('click', () => switchView('PLACE_HISTORY', { placeId: state.activePlaceId }));
    dom.btnBackFromCompare.addEventListener('click', () => {
      if (state.activePlaceId) {
        switchView('PLACE_HISTORY', { placeId: state.activePlaceId });
      } else {
        switchView('PLACES');
      }
    });

    // Botões de Criar Lugar
    dom.btnHeaderNewPlace.addEventListener('click', () => openPlaceModal(null));
    dom.btnCreatePlaceHero.addEventListener('click', () => openPlaceModal(null));
    dom.btnEmptyCreatePlace.addEventListener('click', () => openPlaceModal(null));
    dom.btnQuickCompareAll.addEventListener('click', () => switchView('COMPARE'));

    // Busca no Hub de Lugares
    dom.searchPlaceInput.addEventListener('input', (e) => {
      state.placeSearchQuery = e.target.value;
      renderPlacesList();
    });

    // Ações do Histórico do Lugar
    dom.btnEditPlaceData.addEventListener('click', () => {
      const place = Store.getPlace(state.activePlaceId);
      if (place) openPlaceModal(place);
    });

    dom.btnCreateEvalInPlace.addEventListener('click', () => {
      openEvalModal(state.activePlaceId, null);
    });

    dom.btnComparePlaceEvals.addEventListener('click', () => {
      const place = Store.getPlace(state.activePlaceId);
      if (place) {
        state.comparedEvalIds.clear();
        (place.evaluations || []).forEach(e => state.comparedEvalIds.add(e.id));
        switchView('COMPARE');
      }
    });

    // Ações do Checklist
    dom.selectQuickEvalSwitch.addEventListener('change', (e) => {
      switchView('CHECKLIST', { evalId: e.target.value });
    });

    dom.btnDetailEditEval.addEventListener('click', () => {
      const found = Store.getEvaluation(state.activeEvalId);
      if (found) openEvalModal(found.place.id, found.evaluation);
    });

    dom.btnDetailDuplicateEval.addEventListener('click', () => {
      const found = Store.getEvaluation(state.activeEvalId);
      if (found) {
        const newEval = Store.createEvaluation(found.place.id, {
          title: `Reavaliação (${new Date().toLocaleDateString('pt-BR')})`,
          type: 'REAVALIACAO',
          date: new Date().toISOString().split('T')[0]
        }, found.evaluation.id);
        showToast('Avaliação duplicada com respostas copiadas!');
        switchView('CHECKLIST', { evalId: newEval.id });
      }
    });

    dom.btnDetailCompareThis.addEventListener('click', () => {
      state.comparedEvalIds.clear();
      const place = Store.getPlace(state.activePlaceId);
      if (place) {
        (place.evaluations || []).forEach(e => state.comparedEvalIds.add(e.id));
      }
      switchView('COMPARE');
    });

    dom.btnDetailPrintReport.addEventListener('click', () => {
      const found = Store.getEvaluation(state.activeEvalId);
      if (found) printEvaluationReport(found.place, found.evaluation);
    });

    dom.searchInput.addEventListener('input', (e) => {
      state.checklistSearchQuery = e.target.value;
      const found = Store.getEvaluation(state.activeEvalId);
      if (found) renderChecklist(found.evaluation.answers || {});
    });

    document.querySelectorAll('.btn-status-filter').forEach(btn => {
      btn.addEventListener('click', (e) => {
        document.querySelectorAll('.btn-status-filter').forEach(b => {
          b.className = 'btn-status-filter px-2 py-0.5 rounded text-xs font-semibold text-slate-600 hover:bg-slate-100';
        });
        e.currentTarget.className = 'btn-status-filter px-2 py-0.5 rounded text-xs font-semibold bg-slate-900 text-white';
        state.checklistStatus = e.currentTarget.getAttribute('data-status');
        const found = Store.getEvaluation(state.activeEvalId);
        if (found) renderChecklist(found.evaluation.answers || {});
      });
    });

    dom.btnMarkAllYes.addEventListener('click', () => {
      const rows = dom.checklistItemsList.querySelectorAll('[data-id]');
      const ids = Array.from(rows).map(r => r.getAttribute('data-id'));
      if (ids.length === 0) return;

      if (confirm(`Marcar todos os ${ids.length} itens filtrados como SIM?`)) {
        Store.batchSetAnswers(state.activeEvalId, ids, 'SIM');
        renderChecklistWorkspace();
        showToast(`${ids.length} itens marcados como SIM!`);
      }
    });

    // Alternar Tipo de Gráfico (Barras / Radar / Rosca / Evolução)
    document.querySelectorAll('.btn-chart-type').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const type = e.currentTarget.getAttribute('data-chart');
        state.activeChartType = type;
        const found = Store.getEvaluation(state.activeEvalId);
        if (found) {
          const stats = Calculator.calculate(found.evaluation.answers || {});
          renderEvalChart(stats, found.place, found.evaluation);
        }
      });
    });

    // Recolher / Expandir Painel Gráfico
    if (dom.btnToggleChartCollapse) {
      dom.btnToggleChartCollapse.addEventListener('click', () => {
        state.isChartCollapsed = !state.isChartCollapsed;
        const found = Store.getEvaluation(state.activeEvalId);
        if (found) {
          const stats = Calculator.calculate(found.evaluation.answers || {});
          renderEvalChart(stats, found.place, found.evaluation);
        }
      });
    }

    // Copiar Tabela & Exportar CSV
    dom.btnCopyTable.addEventListener('click', async () => {
      const allFlat = Store.getAllEvaluationsFlat();
      const evalsToCompare = allFlat.filter(e => state.comparedEvalIds.has(e.evalId));
      const statsList = evalsToCompare.map(item => ({
        label: `${item.placeCode} - ${item.evalTitle} (${item.evalDate})`,
        stats: Calculator.calculate(item.answers || {})
      }));

      let tsv = 'ITENS AVALIADOS\t' + statsList.map(s => s.label).join('\t') + '\n';
      UAN_CATEGORIES.forEach(cat => {
        const row = [cat.name];
        statsList.forEach(({ stats }) => {
          row.push(Calculator.formatNumber(stats.categoryStats[cat.name]?.adequacyPct || 0, 1));
        });
        tsv += row.join('\t') + '\n';
      });
      tsv += 'ADEQUAÇÃO GERAL (%)\t' + statsList.map(s => Calculator.formatNumber(s.stats.adequacyPct, 1)).join('\t') + '\n';
      tsv += `Fonte: ${dom.tableSourceInput.value}\n`;

      try {
        await navigator.clipboard.writeText(tsv);
        showToast('Tabela copiada para a área de transferência!');
      } catch (err) {
        showToast('Erro ao copiar tabela.');
      }
    });

    dom.btnExportCSV.addEventListener('click', () => {
      const allFlat = Store.getAllEvaluationsFlat();
      const evalsToCompare = allFlat.filter(e => state.comparedEvalIds.has(e.evalId));
      const statsList = evalsToCompare.map(item => ({
        label: `${item.placeCode} - ${item.evalTitle} (${item.evalDate})`,
        stats: Calculator.calculate(item.answers || {})
      }));

      let csv = 'data:text/csv;charset=utf-8,\uFEFF';
      csv += '"ITENS AVALIADOS";' + statsList.map(s => `"${s.label}"`).join(';') + '\r\n';
      UAN_CATEGORIES.forEach(cat => {
        const row = [`"${cat.name}"`];
        statsList.forEach(({ stats }) => {
          row.push(`"${Calculator.formatNumber(stats.categoryStats[cat.name]?.adequacyPct || 0, 1)}"`);
        });
        csv += row.join(';') + '\r\n';
      });
      csv += '"ADEQUAÇÃO GERAL (%)";' + statsList.map(s => `"${Calculator.formatNumber(s.stats.adequacyPct, 1)}"`).join(';') + '\r\n';
      csv += `"${dom.tableSourceInput.value}";\r\n`;

      const link = document.createElement('a');
      link.href = encodeURI(csv);
      link.download = `comparativo_uan_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      showToast('CSV baixado.');
    });

    // Form Lugar
    dom.btnClosePlaceForm.addEventListener('click', closePlaceModal);
    dom.btnCancelPlaceForm.addEventListener('click', closePlaceModal);

    dom.formPlace.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = dom.formPlaceId.value;
      const data = {
        code: dom.formPlaceCode.value.trim(),
        name: dom.formPlaceName.value.trim(),
        establishment: dom.formPlaceName.value.trim(),
        category: dom.formPlaceCategory.value,
        technicalLead: dom.formPlaceLead.value.trim(),
        address: dom.formPlaceAddress.value.trim()
      };

      if (id) {
        const place = Store.getPlace(id);
        if (place) {
          Object.assign(place, data);
          Store.savePlace(place);
          showToast('Lugar atualizado!');
        }
      } else {
        const newPlace = Store.createPlace(data, true);
        showToast('Novo lugar cadastrado!');
        state.activePlaceId = newPlace.id;
      }

      closePlaceModal();
      if (state.currentView === 'PLACES') {
        renderPlacesList();
      } else if (state.currentView === 'PLACE_HISTORY') {
        renderPlaceHistory();
      }
    });

    dom.btnDeletePlace.addEventListener('click', () => {
      const id = dom.formPlaceId.value;
      if (!id) return;
      if (confirm('Tem certeza que deseja excluir este lugar e todas as suas avaliações?')) {
        if (Store.deletePlace(id)) {
          closePlaceModal();
          showToast('Lugar excluído.');
          switchView('PLACES');
        }
      }
    });

    // Form Avaliação
    dom.btnCloseEvalForm.addEventListener('click', closeEvalModal);
    dom.btnCancelEvalForm.addEventListener('click', closeEvalModal);

    dom.formEval.addEventListener('submit', (e) => {
      e.preventDefault();
      const placeId = dom.formEvalPlaceId.value;
      const evalId = dom.formEvalId.value;
      const data = {
        title: dom.formEvalTitleText.value.trim(),
        date: dom.formEvalDate.value,
        type: dom.formEvalType.value,
        evaluator: dom.formEvalEvaluator.value.trim(),
        notes: dom.formEvalNotes.value.trim()
      };

      if (evalId) {
        Store.updateEvaluation(evalId, data);
        showToast('Dados da avaliação salvos!');
      } else {
        const place = Store.getPlace(placeId);
        const latestEval = place?.evaluations?.[0];
        const cloneId = (dom.chkCloneAnswers.checked && latestEval) ? latestEval.id : null;
        const newEval = Store.createEvaluation(placeId, data, cloneId);
        showToast('Nova avaliação cadastrada!');
        state.activeEvalId = newEval.id;
      }

      closeEvalModal();

      if (state.currentView === 'PLACE_HISTORY') {
        renderPlaceHistory();
      } else if (state.currentView === 'CHECKLIST') {
        renderChecklistWorkspace();
      } else {
        switchView('PLACE_HISTORY', { placeId });
      }
    });

    dom.btnDeleteEval.addEventListener('click', () => {
      const evalId = dom.formEvalId.value;
      if (!evalId) return;
      if (confirm('Excluir esta avaliação?')) {
        if (Store.deleteEvaluation(evalId)) {
          closeEvalModal();
          showToast('Avaliação excluída.');
          if (state.currentView === 'CHECKLIST') {
            switchView('PLACE_HISTORY', { placeId: state.activePlaceId });
          } else {
            renderPlaceHistory();
          }
        }
      }
    });

    // Backup
    dom.btnOpenBackup.addEventListener('click', () => {
      fillExportScopeOptions();
      dom.modalBackup.classList.remove('hidden');
      dom.modalBackup.classList.add('flex');
    });

    dom.btnCloseBackup.addEventListener('click', () => {
      dom.modalBackup.classList.add('hidden');
      dom.modalBackup.classList.remove('flex');
    });

    dom.btnExportJSON.addEventListener('click', () => {
      exportToFile(dom.selectExportScope.value || null);
    });

    dom.btnExportPlace.addEventListener('click', () => {
      exportToFile(state.activePlaceId);
    });

    dom.inputImportJSON.addEventListener('change', (e) => {
      const file = e.target.files[0];
      e.target.value = ''; // permite escolher o mesmo arquivo de novo
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        const parsed = Store.parseImportFile(event.target.result);
        if (!parsed) {
          alert('Este arquivo não é uma exportação válida do BPF Digital.');
          return;
        }
        dom.modalBackup.classList.add('hidden');
        dom.modalBackup.classList.remove('flex');
        openImportPreview(parsed, file.name);
      };
      reader.readAsText(file);
    });

    dom.btnConfirmImport.addEventListener('click', confirmImport);
    [dom.btnCloseImport, dom.btnCancelImport].forEach(btn => btn.addEventListener('click', closeImportPreview));

    // Boas-vindas
    dom.btnWelcomeOpenExample.addEventListener('click', () => {
      closeWelcome();
      const example = Store.getPlaces().find(p => p.isExample);
      if (example) switchView('PLACE_HISTORY', { placeId: example.id });
    });
    dom.btnWelcomeClose.addEventListener('click', closeWelcome);

    // Conta do Google conectada pela primeira vez, sem dados no Drive
    window.addEventListener('bpf-drive-new-account', () => showWelcome(true));

    // Google Drive AppData - Event Listeners
    if (dom.btnOpenGoogleDrive) {
      dom.btnOpenGoogleDrive.addEventListener('click', () => {
        dom.modalGoogleDrive.classList.remove('hidden');
        dom.modalGoogleDrive.classList.add('flex');
        refreshDriveModal();
      });
    }

    if (dom.btnCloseGoogleDrive) {
      dom.btnCloseGoogleDrive.addEventListener('click', () => {
        dom.modalGoogleDrive.classList.add('hidden');
        dom.modalGoogleDrive.classList.remove('flex');
      });
    }

    if (dom.btnDriveConnect) {
      dom.btnDriveConnect.addEventListener('click', () => {
        if (typeof GoogleDriveSync !== 'undefined') {
          GoogleDriveSync.signIn({ sameAccount: true });
        }
      });
    }

    if (dom.btnDriveDisconnect) {
      dom.btnDriveDisconnect.addEventListener('click', async () => {
        if (typeof GoogleDriveSync === 'undefined') return;
        const msg = GoogleDriveSync.hasPendingChanges() && !GoogleDriveSync.isConnected()
          ? 'Há alterações que ainda não foram enviadas ao Google Drive porque a sessão expirou. Se sair agora, elas serão perdidas. Sair mesmo assim?'
          : 'Deseja sair da sua conta? Para usar o app de novo será preciso entrar com o Google.';
        if (!confirm(msg)) return;
        dom.modalGoogleDrive.classList.add('hidden');
        dom.modalGoogleDrive.classList.remove('flex');
        await GoogleDriveSync.signOut();
        lockApp();
        switchView('PLACES');
      });
    }

    // Tela de entrada
    dom.btnLoginGoogle.addEventListener('click', () => GoogleDriveSync.signIn());
    dom.btnLoginContinue.addEventListener('click', () => GoogleDriveSync.signIn({ sameAccount: true }));
    dom.btnLoginOtherAccount.addEventListener('click', () => {
      if (GoogleDriveSync.hasPendingChanges() &&
          !confirm('Há alterações desta conta que ainda não foram enviadas ao Google Drive. Se entrar com outra conta, elas serão perdidas. Continuar?')) {
        return;
      }
      GoogleDriveSync.signIn();
    });

    if (dom.btnDriveSyncNow) {
      dom.btnDriveSyncNow.addEventListener('click', async () => {
        if (typeof GoogleDriveSync !== 'undefined') {
          const btn = dom.btnDriveSyncNow;
          btn.disabled = true;
          const oldHtml = btn.innerHTML;
          btn.innerHTML = '<i class="fa-solid fa-arrows-rotate fa-spin text-[10px]"></i> Sincronizando...';
          const success = await GoogleDriveSync.pullFromDrive(true);
          btn.innerHTML = oldHtml;
          btn.disabled = false;
          if (success) {
            showToast('Banco de dados sincronizado com o Google Drive!');
            switchView(state.currentView);
          } else {
            showToast('Erro ao sincronizar. Verifique a conexão.');
          }
        }
      });
    }

    window.addEventListener('bpf-data-updated', (e) => {
      switchView(state.currentView);
      if (e.detail?.interactive) {
        showToast('Dados atualizados a partir do Google Drive!');
      }
    });

    // Fechar modais ao clicar no fundo escuro (backdrop)
    [dom.modalPlaceForm, dom.modalEvalForm, dom.modalBackup, dom.modalGoogleDrive, dom.modalWelcome, dom.modalImport].forEach(modal => {
      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) {
            modal.classList.add('hidden');
            modal.classList.remove('flex');
          }
        });
      }
    });
  }

  init();
});
