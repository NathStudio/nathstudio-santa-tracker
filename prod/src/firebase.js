/**
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * @fileoverview Initialize function to prepare Firebase and Remote Config.
 */

import firebase from 'firebase/compat/app';
import 'firebase/compat/remote-config';
import defaults from './remote-config-defaults.js';
import isAndroidTWA from './android-twa.js';

export const firebaseConfig = {
  apiKey: 'AIzaSyDTl5kITqwmC6A2z4M5z-Mej_DAOe-fJzM',
  authDomain: 'nathstudio-santa-tracker.firebaseapp.com',
  projectId: 'nathstudio-santa-tracker',
  storageBucket: 'nathstudio-santa-tracker.firebasestorage.app',
  messagingSenderId: '498178477125',
  appId: '1:498178477125:web:8aab6fb162849938f8672c',
  measurementId: 'G-6F8FW4E6KD',
};

export function initialize() {
  firebase.initializeApp(firebaseConfig);

  // Fetch RC, with a fetch timeout of 30s and a key expiry of ~1 minute. This is reset later via
  // the config itself.
  let minimumFetchIntervalMillis = 1000 * 60;
  if (!navigator.onLine) {
    // If the browser thinks we're offline, then allow a much larger range of cached keys (~12
    // hours, the default).
    minimumFetchIntervalMillis *= (12 * 60);
  }
  const remoteConfig = firebase.remoteConfig();
  remoteConfig.settings = {
    fetchTimeoutMillis: 30 * 1000,
    minimumFetchIntervalMillis,
  };

  remoteConfig.defaultConfig = defaults;
  window.firebase = firebase;  // side-effect

  return remoteConfig.fetchAndActivate().catch((err) => {
    gtag('event', 'firebase', {action: 'failure'});
    console.warn('could not fetch remoteConfig, using defaults', err);
  }).then(() => {
    return remoteConfig;
  });
}