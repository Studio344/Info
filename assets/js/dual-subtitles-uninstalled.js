/**
 * Dual Subtitles アンインストール後ページ
 *
 * - URL の ?v=<バージョン> を読み、数字とドットだけの値に限って表示する
 * - navigator.language が ja 以外なら英語カードを先に並べる
 * - FORM_ENTRY_VERSION が設定されていれば、アンケートにバージョンを事前入力する
 *
 * 解析・Cookie・外部通信は行わない。
 */
(function () {
  'use strict';

  var FORM_URL =
    'https://docs.google.com/forms/d/e/1FAIpQLSfM-gW8oEr69CeciVQvzUyHPOO9rJpgGxvxQ229KA-YdqZR4g/viewform';

  // Google フォームの「バージョン」設問の entry ID（数字のみ）。
  // 未確定のあいだは空文字のままにする。空なら事前入力は付けない。
  var FORM_ENTRY_VERSION = '';

  // 例: 1.0.12 — 数字とドットだけ、最大4区切り・20文字まで
  var VERSION_PATTERN = /^\d{1,5}(\.\d{1,5}){0,3}$/;

  function readVersion() {
    var raw;
    try {
      raw = new URLSearchParams(window.location.search).get('v');
    } catch (e) {
      return '';
    }
    if (!raw || raw.length > 20 || !VERSION_PATTERN.test(raw)) return '';
    return raw;
  }

  function surveyUrl(version) {
    if (!version || !/^\d+$/.test(FORM_ENTRY_VERSION)) return FORM_URL;
    return (
      FORM_URL +
      '?usp=pp_url&entry.' +
      FORM_ENTRY_VERSION +
      '=' +
      encodeURIComponent(version)
    );
  }

  function each(selector, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
  }

  var version = readVersion();
  var url = surveyUrl(version);
  var prefilled = url !== FORM_URL;

  each('[data-survey-link]', function (link) {
    link.href = url;
  });

  if (version) {
    each('[data-version]', function (node) {
      node.textContent = version;
    });
    each('[data-version-line]', function (node) {
      node.hidden = false;
    });
    if (prefilled) {
      each('[data-prefill-note]', function (node) {
        node.hidden = false;
      });
    }
  }

  // 日本語以外のブラウザーでは英語カードを先に置く（両方とも常に表示）
  var language = (navigator.language || '').toLowerCase();
  if (language.indexOf('ja') !== 0) {
    var cards = document.getElementById('cards');
    var english = document.getElementById('card-en');
    if (cards && english) {
      cards.insertBefore(english, cards.firstElementChild);
      document.documentElement.lang = 'en';
      document.title = 'Thanks for using Dual Subtitles - Studio344';
    }
  }
})();
