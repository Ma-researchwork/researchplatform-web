/**
 * API client for talking to the Django backend.
 *
 * For someone new to React: this is just a wrapper around `fetch()`.
 * Every component that needs data from the backend calls one of these
 * functions instead of writing fetch() directly. That way, when you
 * change how auth works (or move the API URL, or add error handling),
 * you change it in ONE place.
 *
 * Auth strategy: DRF Token auth. We store the token in localStorage
 * (simple, works for dev; in production you'd want httpOnly cookies).
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

// ---- Auth token storage --------------------------------------------------

const TOKEN_KEY = 'auth_token';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// ---- Generic fetch wrapper -----------------------------------------------

type FetchOptions = RequestInit & { auth?: boolean };

async function apiFetch<T = any>(path: string, options: FetchOptions = {}): Promise<T> {
  const { auth = true, headers = {}, ...rest } = options;

  // When sending FormData (file uploads), let the browser set Content-Type
  // itself — it must include the multipart boundary. Forcing application/json
  // here would break the upload.
  const isFormData = rest.body instanceof FormData;

  const finalHeaders: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(headers as Record<string, string>),
  };

  if (auth) {
    const token = getToken();
    if (token) finalHeaders['Authorization'] = `Token ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...rest, headers: finalHeaders });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || JSON.stringify(body);
    } catch {}
    throw new Error(`${res.status}: ${detail}`);
  }

  // Some endpoints return 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json();
}

// ---- Types matching the Django serializers -------------------------------

export interface User {
  id: number;
  username: string;
  display_name: string;
  avatar: string | null;
  avatar_choice: number;
  reputation: number;
  affiliation: string;
  website?: string;
  bio?: string;
}

export interface Hub {
  id: number;
  name: string;
  slug: string;
  description: string;
  paper_count: number;
}

export interface Paper {
  id: number;
  title: string;
  slug: string;
  kind: 'preprint' | 'published' | 'post' | 'replication';
  submitter: User;
  authors_text: string;
  hubs: Hub[];
  doi: string;
  arxiv_id: string;
  external_url: string;
  license?: string;
  abstract?: string;
  upvote_count: number;
  downvote_count: number;
  score: number;
  comment_count: number;
  created_at: string;
}

export interface Comment {
  id: number;
  author: User;
  content_type: string;
  object_id: number;
  parent: number | null;
  body: string;
  upvote_count: number;
  downvote_count: number;
  score: number;
  is_deleted: boolean;
  created_at: string;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

// ---- Auth ----------------------------------------------------------------

export async function login(username: string, password: string): Promise<{ token: string }> {
  // DRF's built-in token endpoint expects username + password (not email).
  // For now we expose username; in a real app you'd accept either.
  const res = await fetch(`${API_URL.replace('/api', '')}/api-token-auth/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error('Invalid username or password');
  const data = await res.json();
  setToken(data.token);
  return data;
}

export function logout() {
  clearToken();
}

/**
 * Sign in with Google. Takes the ID token (credential) from Google Identity
 * Services and exchanges it for this platform's auth token.
 */
export async function googleLogin(credential: string): Promise<{
  token: string;
  created: boolean;
  user: { id: number; username: string; email: string; display_name: string };
}> {
  const res = await fetch(`${API_URL}/auth/google/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential }),
  });
  if (!res.ok) {
    let msg = 'Google sign-in failed.';
    try { msg = (await res.json()).detail || msg; } catch {}
    throw new Error(msg);
  }
  const data = await res.json();
  setToken(data.token);
  return data;
}

export async function register(data: {
  username: string;
  email: string;
  display_name: string;
  password: string;
  password2: string;
}): Promise<{ token: string; user: User }> {
  const res = await fetch(`${API_URL}/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const body = await res.json();
  if (!res.ok) {
    // DRF returns field errors as {field: [messages]}
    const firstError = Object.entries(body)[0];
    const msg = firstError
      ? `${firstError[0]}: ${Array.isArray(firstError[1]) ? firstError[1][0] : firstError[1]}`
      : 'Registration failed';
    throw new Error(msg);
  }
  setToken(body.token);
  return body;
}

export async function getMe(): Promise<User & { email: string; bio: string; orcid: string }> {
  return apiFetch('/me/');
}

export async function updateMe(data: {
  display_name?: string;
  bio?: string;
  affiliation?: string;
  orcid?: string;
  website?: string;
  email?: string;
  avatar_choice?: number;
}): Promise<User & { email: string; bio: string; orcid: string }> {
  return apiFetch('/me/', { method: 'PATCH', body: JSON.stringify(data) });
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ detail: string }> {
  return apiFetch('/change-password/', {
    method: 'POST',
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });
}

export interface UserProfile {
  user: User & { affiliation?: string };
  papers: Paper[];
  stats: {
    paper_count: number;
    review_count: number;
    points: number;
    reputation: number;
  };
}

export async function getUserProfile(username: string): Promise<UserProfile> {
  return apiFetch(`/users/${username}/profile/`, { auth: false });
}

// ---- Papers --------------------------------------------------------------

export async function listPapers(params: {
  ordering?: string;
  hub?: string;
  search?: string;
} = {}): Promise<Paginated<Paper>> {
  const query = new URLSearchParams();
  if (params.ordering) query.set('ordering', params.ordering);
  if (params.hub) query.set('hubs__slug', params.hub);
  if (params.search) query.set('search', params.search);
  const qs = query.toString();
  return apiFetch(`/papers/${qs ? `?${qs}` : ''}`, { auth: false });
}

export async function getPaper(slug: string): Promise<Paper> {
  return apiFetch(`/papers/${slug}/`, { auth: false });
}

export async function createPaper(data: {
  title: string;
  abstract?: string;
  kind?: Paper['kind'];
  hubs: number[];
  authors_text?: string;
  doi?: string;
  external_url?: string;
}): Promise<Paper> {
  // The detail serializer now accepts hub IDs under `hub_ids` (it returns
  // full hub objects under `hubs` on read).
  const { hubs, ...rest } = data;
  const payload = { ...rest, hub_ids: hubs };
  return apiFetch('/papers/', { method: 'POST', body: JSON.stringify(payload) });
}

// ---- Hubs ----------------------------------------------------------------

export async function listHubs(): Promise<Paginated<Hub>> {
  return apiFetch('/hubs/', { auth: false });
}

// ---- Votes ---------------------------------------------------------------

export async function castVote(
  contentType: 'paper' | 'comment',
  objectId: number,
  direction: 1 | -1
): Promise<void> {
  await apiFetch('/votes/', {
    method: 'POST',
    body: JSON.stringify({ content_type: contentType, object_id: objectId, direction }),
  });
}

// ---- Comments ------------------------------------------------------------

export async function listComments(paperId: number): Promise<Paginated<Comment>> {
  return apiFetch(
    `/comments/?content_type__model=paper&object_id=${paperId}`,
    { auth: false }
  );
}

export async function createComment(data: {
  content_type: 'paper' | 'comment';
  object_id: number;
  body: string;
  parent?: number;
}): Promise<Comment> {
  return apiFetch('/comments/', { method: 'POST', body: JSON.stringify(data) });
}

// ---- Points --------------------------------------------------------------

export async function getBalance(): Promise<{ balance: number }> {
  return apiFetch('/points/balance/');
}

export async function getPointsHistory(): Promise<Paginated<{
  id: number;
  delta: number;
  reason: string;
  created_at: string;
}>> {
  return apiFetch('/points/');
}

// ---- Peer Reviews --------------------------------------------------------

export interface PeerReview {
  id: number;
  paper: number;
  reviewer: User;
  summary: string;
  strengths: string;
  weaknesses: string;
  rating_overall: number;
  rating_methods: number | null;
  rating_impact: number | null;
  rating_results: number | null;
  rating_discussion: number | null;
  recommendation: 'accept' | 'minor_revision' | 'major_revision' | 'reject' | '';
  upvote_count: number;
  downvote_count: number;
  score: number;
  created_at: string;
}

export async function listReviews(paperId: number): Promise<Paginated<PeerReview>> {
  return apiFetch(`/reviews/?paper=${paperId}`, { auth: false });
}

// ---- Bookmarks (saved papers) -------------------------------------------

export interface Bookmark {
  id: number;
  paper: Paper;
  created_at: string;
}

export async function listBookmarks(): Promise<Paginated<Bookmark>> {
  return apiFetch('/bookmarks/');
}

export async function getBookmarkIds(): Promise<number[]> {
  const res = await apiFetch('/bookmarks/ids/');
  return res.paper_ids ?? [];
}

export async function savePaper(paperId: number): Promise<Bookmark> {
  return apiFetch('/bookmarks/', { method: 'POST', body: JSON.stringify({ paper: paperId }) });
}

export async function unsavePaper(bookmarkId: number): Promise<void> {
  await apiFetch(`/bookmarks/${bookmarkId}/`, { method: 'DELETE' });
}

export async function unsavePaperByPaperId(paperId: number): Promise<void> {
  await apiFetch(`/bookmarks/by-paper/${paperId}/`, { method: 'DELETE' });
}

// ---- Journal: manuscripts ------------------------------------------------

export interface Manuscript {
  id: number;
  title: string;
  slug: string;
  abstract: string;
  authors_text: string;
  submitter: User;
  hubs: Hub[];
  status: 'submitted' | 'under_review' | 'revisions_requested'
        | 'accepted' | 'rejected' | 'published' | 'withdrawn';
  status_display: string;
  cover_letter?: string;
  funding_statement?: string;
  manuscript_file?: string | null;
  doi_international: string;
  doi_china: string;
  events?: EditorialEvent[];
  editorial_reviews?: EditorialReview[];
  submitted_at: string;
  updated_at: string;
  decided_at?: string | null;
}

export interface EditorialReview {
  id: number;
  editor: User;
  recommendation: 'accept' | 'minor' | 'major' | 'reject' | 'comment';
  recommendation_display: string;
  comment: string;
  created_at: string;
  updated_at: string;
}

export interface EditorialEvent {
  id: number;
  actor: User | null;
  from_status: string;
  to_status: string;
  note: string;
  created_at: string;
}

export interface EditorialBoardMember {
  id: number;
  name: string;
  role: string;
  role_display: string;
  affiliation: string;
  avatar_url: string;
}

export async function listPublishedManuscripts(): Promise<Paginated<Manuscript>> {
  return apiFetch('/manuscripts/', { auth: false });
}

export async function listMyManuscripts(): Promise<Paginated<Manuscript>> {
  return apiFetch('/manuscripts/mine/');
}

export async function getManuscript(slug: string): Promise<Manuscript> {
  return apiFetch(`/manuscripts/${slug}/`);
}

export async function withdrawManuscript(slug: string): Promise<Manuscript> {
  return apiFetch(`/manuscripts/${slug}/withdraw/`, { method: 'POST', body: '{}' });
}

// ---- Journal: editor actions --------------------------------------------

export async function getEditorStatus(): Promise<boolean> {
  try {
    const r = await apiFetch('/me/editor-status/');
    return !!r.is_editor;
  } catch {
    return false;
  }
}

export async function listReviewQueue(): Promise<Manuscript[]> {
  const r = await apiFetch('/manuscripts/queue/');
  return Array.isArray(r) ? r : (r.results ?? []);
}

export async function submitEditorReview(
  slug: string,
  comment: string,
  recommendation: string,
): Promise<EditorialReview> {
  return apiFetch(`/manuscripts/${slug}/review/`, {
    method: 'POST',
    body: JSON.stringify({ comment, recommendation }),
  });
}

export async function decideManuscript(
  slug: string,
  status: string,
  note = '',
): Promise<Manuscript> {
  return apiFetch(`/manuscripts/${slug}/decide/`, {
    method: 'POST',
    body: JSON.stringify({ status, note }),
  });
}

export async function submitManuscript(data: {
  title: string;
  abstract: string;
  authors_text: string;
  cover_letter?: string;
  funding_statement?: string;
  declared_original: boolean;
  declared_no_conflict: boolean;
  hub_ids?: number[];
  manuscript_file?: File | null;
}): Promise<Manuscript> {
  const fd = new FormData();
  fd.append('title', data.title);
  fd.append('abstract', data.abstract);
  fd.append('authors_text', data.authors_text);
  if (data.cover_letter) fd.append('cover_letter', data.cover_letter);
  if (data.funding_statement) fd.append('funding_statement', data.funding_statement);
  fd.append('declared_original', String(data.declared_original));
  fd.append('declared_no_conflict', String(data.declared_no_conflict));
  (data.hub_ids ?? []).forEach(id => fd.append('hub_ids', String(id)));
  if (data.manuscript_file) fd.append('manuscript_file', data.manuscript_file);

  return apiFetch('/manuscripts/', { method: 'POST', body: fd });
}

export async function listEditorialBoard(): Promise<Paginated<EditorialBoardMember>> {
  return apiFetch('/editorial-board/', { auth: false });
}

// ---- Dashboard -----------------------------------------------------------

export interface DashboardStats {
  papers: number;
  researchers: number;
  reviews: number;
  comments: number;
  points_awarded: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  return apiFetch('/dashboard/stats/', { auth: false });
}

export async function getDashboardTrending(): Promise<Paper[]> {
  return apiFetch('/dashboard/trending/', { auth: false });
}

export interface RecentUser {
  username: string;
  display_name: string;
  avatar_choice: number;
}

export async function getRecentUsers(): Promise<RecentUser[]> {
  return apiFetch('/dashboard/recent-users/', { auth: false });
}

// ---- Activity map ---------------------------------------------------------

export interface ActivityData {
  by_country: { country: string; count: number }[];
  recent: { kind: string; kind_display: string; country: string; created_at: string }[];
  total: number;
}

export async function getActivity(): Promise<ActivityData> {
  return apiFetch('/dashboard/activity/', { auth: false });
}

// ---- Datasets (GEO) -------------------------------------------------------

export interface Dataset {
  id: number;
  accession: string;
  title: string;
  summary: string;
  organism: string;
  tissue: string;
  pmid: string;
  geo_date: string;
  geo_url: string;
  pubmed_url: string;
}

export async function getDatasets(): Promise<{ count: number; results: Dataset[] }> {
  return apiFetch('/datasets/', { auth: false });
}

// ---- Manuscript PDF downloads --------------------------------------------
// These endpoints return PDF files, so we just build the URL and let the
// browser download it directly.

export function manuscriptPaperPdfUrl(slug: string): string {
  return `${API_URL}/manuscripts/${slug}/paper-pdf/`;
}

export function manuscriptCertificatePdfUrl(slug: string): string {
  return `${API_URL}/manuscripts/${slug}/certificate-pdf/`;
}

// ---- Notifications --------------------------------------------------------

export interface AppNotification {
  id: number;
  kind: string;
  message: string;
  url: string;
  is_read: boolean;
  created_at: string;
}

export async function getNotifications(): Promise<AppNotification[]> {
  return apiFetch('/notifications/');
}

export async function getUnreadCount(): Promise<number> {
  const d = await apiFetch('/notifications/unread-count/');
  return d.unread ?? 0;
}

export async function markNotificationsRead(ids?: number[]): Promise<void> {
  await apiFetch('/notifications/mark-read/', {
    method: 'POST',
    body: JSON.stringify(ids ? { ids } : {}),
  });
}

// External public APIs — GitHub & HuggingFace (called directly from browser).
export interface GitHubRepo {
  full_name: string;
  description: string | null;
  stargazers_count: number;
  language: string | null;
  html_url: string;
}

export async function getTopGitHubRepos(): Promise<GitHubRepo[]> {
  const res = await fetch(
    'https://api.github.com/search/repositories?q=stars:>50000&sort=stars&order=desc&per_page=12',
  );
  if (!res.ok) throw new Error('GitHub API error');
  const data = await res.json();
  return data.items ?? [];
}

export interface HFModel {
  id: string;
  likes: number;
  downloads: number;
  pipeline_tag: string | null;
}

export async function getTopHFModels(): Promise<HFModel[]> {
  const res = await fetch(
    'https://huggingface.co/api/models?sort=likes&direction=-1&limit=12',
  );
  if (!res.ok) throw new Error('HuggingFace API error');
  return res.json();
}

// ---- Journal feed (peer-reviewed papers) --------------------------------

export async function listJournal(): Promise<Paginated<Paper>> {
  return apiFetch('/papers/journal/', { auth: false });
}

// ---- AI reports & plans --------------------------------------------------

export interface PlanTier {
  id: number;
  code: string;
  name: string;
  description: string;
  ai_model: string;
  ai_model_label: string;
  monthly_reports: number;
  price_cents: number;
  price_yuan: number;
  highlighted: boolean;
  feature_list: string[];
}

export interface UserPlan {
  tier: PlanTier;
  reports_used: number;
  reports_remaining: number;
  period_started: string;
}

export interface PaperReport {
  id: number;
  paper: number;
  ai_model: string;
  status: 'pending' | 'complete' | 'failed';
  content: string;
  error_message: string;
  tokens_used: number;
  created_at: string;
}

export async function listPlans(): Promise<Paginated<PlanTier>> {
  return apiFetch('/plans/', { auth: false });
}

export async function getMyPlan(): Promise<UserPlan> {
  return apiFetch('/my-plan/');
}

export async function getPaperReport(paperId: number): Promise<PaperReport | null> {
  try {
    return await apiFetch(`/papers/${paperId}/ai-report/`, { auth: false });
  } catch {
    return null;  // 404 = no report yet
  }
}

export async function generatePaperReport(
  paperId: number,
  force = false,
): Promise<PaperReport> {
  return apiFetch(`/papers/${paperId}/ai-report/`, {
    method: 'POST',
    body: JSON.stringify({ force }),
  });
}

// ---- Documents (Notebook) ------------------------------------------------

export interface Document {
  id: number;
  title: string;
  slug: string;
  body?: string;
  kind: 'note' | 'draft' | 'prereg' | 'protocol';
  visibility: 'private' | 'unlisted' | 'public';
  owner: User;
  excerpt?: string;
  word_count: number;
  related_paper?: number | null;
  created_at: string;
  updated_at: string;
}

export async function listDocuments(): Promise<Paginated<Document>> {
  return apiFetch('/documents/');
}

export async function listPublicDocuments(): Promise<Paginated<Document>> {
  return apiFetch('/documents/public/', { auth: false });
}

export async function getDocument(slug: string): Promise<Document> {
  return apiFetch(`/documents/${slug}/`);
}

export async function createDocument(data: {
  title: string;
  body?: string;
  kind?: Document['kind'];
  visibility?: Document['visibility'];
}): Promise<Document> {
  return apiFetch('/documents/', { method: 'POST', body: JSON.stringify(data) });
}

export async function updateDocument(slug: string, data: Partial<{
  title: string;
  body: string;
  kind: Document['kind'];
  visibility: Document['visibility'];
}>): Promise<Document> {
  return apiFetch(`/documents/${slug}/`, { method: 'PATCH', body: JSON.stringify(data) });
}

export async function deleteDocument(slug: string): Promise<void> {
  await apiFetch(`/documents/${slug}/`, { method: 'DELETE' });
}

export async function createReview(data: {
  paper: number;
  summary: string;
  strengths?: string;
  weaknesses?: string;
  rating_overall: number;
  rating_methods?: number;
  rating_impact?: number;
  rating_results?: number;
  rating_discussion?: number;
  recommendation?: string;
}): Promise<PeerReview> {
  return apiFetch('/reviews/', { method: 'POST', body: JSON.stringify(data) });
}
