import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ArrowRight, BookOpen, Box, Check, ChevronDown, Clock3, Cloud,
  HardDrive, Layers3, ListChecks, Terminal, Zap,
} from 'lucide-react';
import { isSignedIn, signOut } from './api.js';
import { AuthPage } from './AuthPage.jsx';
import { lessons } from './lessons.js';
import { Link } from './Link.jsx';
import { navigate, usePage } from './router.js';
import { Tasks } from './Tasks.jsx';

const storageKey = 'cloudpath-completed';
const filters = ['All lessons', 'To do', 'Completed'];
const lessonIcons = [Cloud, Terminal, Box, Layers3, BookOpen, Zap];
const totalMinutes = lessons.reduce((total, lesson) => total + lesson.minutes, 0);

function readProgress() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]');
    const lessonIds = lessons.map(({ id }) => id);
    return new Set(Array.isArray(saved) ? saved.filter((id) => lessonIds.includes(id)) : []);
  } catch {
    return new Set();
  }
}

function Lesson({ lesson, index, done, expanded, onExpand, onToggle }) {
  const Icon = lessonIcons[index];

  return (
    <li className="lesson">
      <div className="lesson-row">
        <span className={`lesson-icon ${lesson.topic.toLowerCase()}`} aria-hidden="true">
          <Icon size={20} />
        </span>
        <div className="lesson-main">
          <Pressable
            nativeID={`lesson-${lesson.id}`}
            role="button"
            aria-expanded={expanded}
            aria-controls={`details-${lesson.id}`}
            onPress={onExpand}
            style={({ hovered }) => [styles.lessonTrigger, hovered && styles.lessonHovered]}
          >
            <Text style={styles.lessonTitle}>{lesson.title}</Text>
            <ChevronDown aria-hidden="true" size={14} className={expanded ? 'chevron expanded' : 'chevron'} />
          </Pressable>
          <div className="lesson-meta">
            <span>{lesson.topic}</span>
            <span className="meta-dot" aria-hidden="true" />
            <span>{lesson.minutes} min</span>
          </div>
        </div>
        <label className="check-target">
          <input type="checkbox" checked={done} onChange={onToggle} aria-label={`Complete ${lesson.title}`} />
          <span className="checkbox-mark">
            {done && <Check size={14} strokeWidth={2.8} aria-hidden="true" />}
          </span>
        </label>
      </div>
      <div className="lesson-details" id={`details-${lesson.id}`} hidden={!expanded}>
        <p>{lesson.summary}</p>
        <p><strong>Try it</strong> {lesson.exercise}</p>
      </div>
    </li>
  );
}

function Home({ signedIn, onSessionEnd }) {
  const [completed, setCompleted] = useState(readProgress);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [filter, setFilter] = useState(filters[0]);
  const [expandedId, setExpandedId] = useState(null);
  const [focusId, setFocusId] = useState(null);
  const percent = Math.round((completed.size / lessons.length) * 100);
  const nextLesson = lessons.find(({ id }) => !completed.has(id));

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify([...completed]));
    } catch {
      setStorageAvailable(false);
    }
  }, [completed]);

  useEffect(() => {
    if (!focusId) return;

    document.getElementById(focusId)?.focus();
    setFocusId(null);
  }, [focusId]);

  function toggleCompleted(id) {
    if (filter !== filters[0]) {
      setFocusId(`filter-${filters.indexOf(filter)}`);
    }

    setCompleted((previous) => {
      const updated = new Set(previous);
      if (updated.has(id)) updated.delete(id);
      else updated.add(id);
      return updated;
    });
  }

  function openNextLesson() {
    const lesson = nextLesson ?? lessons[0];
    setFilter(filters[0]);
    setExpandedId(lesson.id);
    setFocusId(`lesson-${lesson.id}`);
  }

  const visibleLessons = lessons.filter(({ id }) => {
    if (filter === 'Completed') return completed.has(id);
    if (filter === 'To do') return !completed.has(id);
    return true;
  });

  return (
    <main className="shell workspace">
      <section className="hero" aria-labelledby="page-title">
        <div className="hero-content">
          <span className="eyebrow">Learning roadmap</span>
          <h1 id="page-title">Cloud computing<br />from the ground up.</h1>
          <p>Build practical skills in the terminal, containers, and Azure, one short lesson at a time.</p>
          <Pressable
            role="button"
            onPress={openNextLesson}
            style={({ hovered }) => [styles.heroButton, hovered && styles.heroButtonHovered]}
          >
            <Text style={styles.heroButtonText}>
              {nextLesson ? (completed.size ? 'Continue learning' : 'Start learning') : 'Review lessons'}
            </Text>
            <ArrowRight size={17} aria-hidden="true" />
          </Pressable>
        </div>
      </section>

      <div className="dashboard">
        <section aria-labelledby="lesson-heading">
          <div className="section-heading">
            <div>
              <h2 id="lesson-heading">Your learning path</h2>
              <p>{lessons.length} lessons <span aria-hidden="true">·</span> {Math.floor(totalMinutes / 60)} hr {totalMinutes % 60} min</p>
            </div>
            <View role="group" aria-label="Filter lessons" style={styles.filters}>
              {filters.map((name, index) => (
                <Pressable
                  key={name}
                  nativeID={`filter-${index}`}
                  role="button"
                  aria-pressed={filter === name}
                  onPress={() => setFilter(name)}
                  style={({ hovered }) => [
                    styles.filter,
                    hovered && styles.filterHovered,
                    filter === name && styles.activeFilter,
                  ]}
                >
                  <Text style={[styles.filterText, filter === name && styles.activeFilterText]}>{name}</Text>
                </Pressable>
              ))}
            </View>
          </div>

          {visibleLessons.length ? (
            <ul className="lesson-list" role="list">
              {visibleLessons.map((lesson) => (
                <Lesson
                  key={lesson.id}
                  lesson={lesson}
                  index={lessons.indexOf(lesson)}
                  done={completed.has(lesson.id)}
                  expanded={expandedId === lesson.id}
                  onExpand={() => setExpandedId(expandedId === lesson.id ? null : lesson.id)}
                  onToggle={() => toggleCompleted(lesson.id)}
                />
              ))}
            </ul>
          ) : (
            <p className="empty" role="status">
              {filter === 'Completed' ? 'Completed lessons will appear here.' : 'You’ve completed every lesson.'}
            </p>
          )}
        </section>

        <aside className="sidebar" aria-label="Learning overview">
          <section className="progress-card" aria-labelledby="progress-heading">
            <div className="card-title">
              <ListChecks size={19} aria-hidden="true" />
              <h2 id="progress-heading">Your progress</h2>
            </div>
            <div className="progress-summary" role="status">
              <div className="progress-ring" style={{ '--progress': `${percent}%` }}>
                <strong>{percent}%</strong>
              </div>
              <div>
                <strong>{completed.size} of {lessons.length} lessons</strong>
                <p>completed</p>
              </div>
            </div>
            <p className="storage-status" role="status">
              <HardDrive size={14} aria-hidden="true" />
              {storageAvailable ? 'Saved in this browser' : 'Saved for this session only'}
            </p>
          </section>

          <section className="next-card" aria-labelledby="next-heading">
            <div className="card-title">
              <Clock3 size={18} aria-hidden="true" />
              <h2 id="next-heading">{nextLesson ? 'Up next' : 'Roadmap complete'}</h2>
            </div>
            {nextLesson ? (
              <>
                <h3>{nextLesson.title}</h3>
                <p>{nextLesson.summary}</p>
              </>
            ) : <p>You’ve finished all {lessons.length} lessons.</p>}
          </section>
        </aside>
      </div>

      <Tasks signedIn={signedIn} onSessionEnd={onSessionEnd} />
    </main>
  );
}

const pageTitles = {
  '/': 'Cloudpath | Cloud Computing Roadmap',
  '/login': 'Log in | Cloudpath',
  '/signup': 'Sign up | Cloudpath',
};

export function App() {
  const currentPage = usePage();
  const [signedIn, setSignedIn] = useState(isSignedIn);
  const [notice, setNotice] = useState('');
  // Someone already logged in has no use for the account pages.
  const page = signedIn ? '/' : currentPage;

  useEffect(() => {
    document.title = pageTitles[page];
    if (page !== currentPage) navigate(page, { replace: true });
  }, [page, currentPage]);

  function handleSignedIn() {
    setNotice('');
    setSignedIn(true);
    navigate('/', { replace: true });
    // Wait for the home page to render before scrolling to the tasks.
    setTimeout(() => document.getElementById('tasks')?.scrollIntoView());
  }

  function handleSignOut() {
    signOut();
    setSignedIn(false);
  }

  function handleSessionEnd() {
    handleSignOut();
    setNotice('Your session has ended. Log in again.');
    navigate('/login');
  }

  return (
    <>
      <header className="topbar">
        <div className="shell topbar-inner">
          <Link className="wordmark" to="/">
            <span className="brand-icon"><Cloud size={20} aria-hidden="true" /></span>
            <span>Cloudpath</span>
          </Link>
          <nav className="account-actions" aria-label="Account">
            {signedIn ? (
              <button className="button secondary" type="button" onClick={handleSignOut}>Log out</button>
            ) : (
              <>
                <Link className="button secondary" to="/login" aria-current={page === '/login' ? 'page' : undefined}>Log in</Link>
                <Link className="button" to="/signup" aria-current={page === '/signup' ? 'page' : undefined}>Sign up</Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {page === '/' ? <Home signedIn={signedIn} onSessionEnd={handleSessionEnd} /> : (
        <AuthPage
          key={page}
          creating={page === '/signup'}
          notice={notice}
          onNotice={setNotice}
          onSignedIn={handleSignedIn}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  heroButton: {
    minHeight: 46,
    alignSelf: 'flex-start',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    backgroundColor: '#c9f4ab',
    color: '#122819',
    borderRadius: 9,
    paddingHorizontal: 16,
  },
  heroButtonHovered: { backgroundColor: '#e0ffd0' },
  heroButtonText: { color: '#122819', fontSize: 14, fontWeight: '700' },
  filters: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 2,
    padding: 3,
    backgroundColor: '#e9eee9',
    borderColor: '#e2e8e1',
    borderWidth: 1,
    borderRadius: 10,
  },
  filter: { justifyContent: 'center', paddingHorizontal: 11, minHeight: 32, borderRadius: 7 },
  filterHovered: { backgroundColor: '#dfe8df' },
  filterText: { color: '#526258', fontSize: 12, fontWeight: '600' },
  activeFilter: { backgroundColor: '#ffffff', boxShadow: '0 1px 3px #1933221f' },
  activeFilterText: { color: '#183b28' },
  lessonTrigger: { alignSelf: 'flex-start', flexDirection: 'row', gap: 7, alignItems: 'center', minHeight: 26 },
  lessonHovered: { textDecorationLine: 'underline' },
  lessonTitle: { color: '#192a21', fontSize: 15, fontWeight: '700', lineHeight: 22, flexShrink: 1 },
});
