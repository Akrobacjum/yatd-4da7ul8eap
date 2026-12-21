
  /* ================= UI ================= */
  const ICONS = {
    k_goblin: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#2b2a16"/><path d="M6.5 21.5l2.6-1.8M10.2 21.8l1.6-2.2M13.4 21.6l2.4-1.6M16 22l1.6-1.5" stroke="#d6c070" stroke-width="0.9" stroke-linecap="round"/><path d="M5.2 11.6l4.3 1.6-1.3 2.8zM18.8 11.6l-4.3 1.6 1.3 2.8z" fill="#86bd48"/><circle cx="12" cy="14" r="4.3" fill="#a7d060"/><circle cx="10.3" cy="13.3" r="1" fill="#ffe066"/><circle cx="13.7" cy="13.3" r="1" fill="#ffe066"/><path d="M10.2 16.2q1.8 1 3.6 0" fill="none" stroke="#2d3a14" stroke-width="0.9"/><path d="M10.9 16.5l.4.9.4-.9M12.4 16.5l.4.9.4-.9" fill="#f4f0dc"/></svg>',
    k_spider: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#211a30"/><g stroke="#d4cbe8" stroke-width="0.7" fill="none" opacity="0.85"><path d="M12 15.5L5 9M12 15.5L19 9M12 15.5L4.6 15.5M12 15.5L19.4 15.5M12 15.5L6 22M12 15.5L18 22M12 15.5V7"/><path d="M9.6 13.3L12 11.6l2.4 1.7.9 2.2-.9 2.4L12 19.4l-2.4-1.5-.9-2.4z"/><path d="M7.4 11.2L12 9l4.6 2.2 1.8 4.3-1.8 4.5L12 21.4 7.4 20l-1.8-4.5z"/></g><g stroke="#e9e3f6" stroke-width="0.8" stroke-linecap="round"><path d="M10.4 14.6l-2.2-1.6M10.4 15.4l-2.6-.2M10.6 16.2l-2.2 1.4M13.6 14.6l2.2-1.6M13.6 15.4l2.6-.2M13.4 16.2l2.2 1.4"/></g><ellipse cx="12" cy="15.6" rx="1.9" ry="2.3" fill="#120d1a" stroke="#e9e3f6" stroke-width="0.6"/><circle cx="12" cy="13.2" r="1.1" fill="#120d1a" stroke="#e9e3f6" stroke-width="0.5"/><circle cx="11.6" cy="13" r="0.3" fill="#ff5a6a"/><circle cx="12.4" cy="13" r="0.3" fill="#ff5a6a"/></svg>',
    k_ogre: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#33201a"/><path d="M6.5 20q2.5-1.4 4.2.2 1.4 1.5-.8 2.3H6.2q-1.3-1.1.3-2.5z" fill="#8e1f1a"/><g stroke="#120a06" stroke-width="1.1" stroke-linecap="round"><path d="M14.5 8.8l2.6 5.2M16.6 8.4l2.4 4.8M12.4 9.4l2.6 5.2"/></g><path d="M7.6 18.4L16 12.6" stroke="#ece2c8" stroke-width="2.3" stroke-linecap="round"/><circle cx="6.9" cy="17.6" r="1.25" fill="#ece2c8"/><circle cx="7.9" cy="19.3" r="1.25" fill="#ece2c8"/><circle cx="15.8" cy="11.6" r="1.25" fill="#ece2c8"/><circle cx="16.9" cy="13.3" r="1.25" fill="#ece2c8"/></svg>',
    k_haunt: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#16253a"/><circle cx="12" cy="15" r="6.2" fill="none" stroke="#a6e8ff" stroke-width="0.9"/><path d="M12 9.2l3.4 10.5-8.9-6.5h11l-8.9 6.5z" fill="none" stroke="#a6e8ff" stroke-width="0.8" stroke-linejoin="round"/><path d="M9 13.5q0-4 3-4t3 4v5l-1-1-1 1-1-1-1 1-1-1-1 1z" fill="#e8f8ff" opacity="0.92"/><circle cx="11" cy="13" r="0.7" fill="#16253a"/><circle cx="13" cy="13" r="0.7" fill="#16253a"/></svg>',
    k_bats: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#1d1530"/><circle cx="14.2" cy="12" r="4.6" fill="#bba2e6"/><circle cx="16" cy="11" r="4" fill="#1d1530"/><path d="M12 16.6q-1.6-2.6-6.6-2.4 1.6 1 1.2 2.8 1.6-.8 2.6.6.8-1.2 2.8-1zM12 16.6q1.6-2.6 6.6-2.4-1.6 1-1.2 2.8-1.6-.8-2.6.6-.8-1.2-2.8-1z" fill="#0c0812" stroke="#bba2e6" stroke-width="0.5" stroke-linejoin="round"/><ellipse cx="12" cy="17" rx="1.1" ry="1.4" fill="#0c0812"/><circle cx="11.6" cy="16.7" r="0.28" fill="#ff5a6a"/><circle cx="12.4" cy="16.7" r="0.28" fill="#ff5a6a"/><g fill="#d8d2c0"><circle cx="7" cy="21.3" r="0.5"/><circle cx="9.5" cy="21.8" r="0.4"/><circle cx="15.5" cy="21.5" r="0.5"/><circle cx="17.6" cy="21.9" r="0.4"/></g></svg>',
    k_ossuary: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#2a2520"/><path d="M6.3 22v-3.4h1.6V22zM16.1 22v-3.4h1.6V22z" fill="#f2e8cc"/><path d="M7.1 18.3q-.6-.8 0-1.6.6.8 0 1.6zM16.9 18.3q-.6-.8 0-1.6.6.8 0 1.6z" fill="#ffc35a"/><circle cx="12" cy="13.6" r="4" fill="#efe6cc"/><rect x="9.8" y="16.3" width="4.4" height="2.6" rx="0.6" fill="#efe6cc"/><circle cx="10.4" cy="13.5" r="1.15" fill="#1a1424"/><circle cx="13.6" cy="13.5" r="1.15" fill="#1a1424"/><path d="M11.6 15.6h.8l-.4.9z" fill="#1a1424"/><path d="M10.9 17.2v1.5M12 17.2v1.5M13.1 17.2v1.5" stroke="#8a826e" stroke-width="0.5"/></svg>',
    k_armory: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#262c35"/><path d="M7 8.6l10 11M17 8.6l-10 11" stroke="#d4dbe4" stroke-width="1.5" stroke-linecap="round"/><path d="M5.6 18.4l2.4 2.4M18.4 18.4l-2.4 2.4" stroke="#8a6a32" stroke-width="2" stroke-linecap="round"/><path d="M12 10.6q3 .9 4.2.4v4.2q0 3.8-4.2 5.6-4.2-1.8-4.2-5.6V11q1.2.5 4.2-.4z" fill="#7a2a24" stroke="#c9a24e" stroke-width="0.9"/><path d="M12 12v6.6M9.3 14.6h5.4" stroke="#c9a24e" stroke-width="0.8"/></svg>',
    k_forge: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#311a0e"/><path d="M5.6 15.6h12.2q2.2 0 2.4 1.4h-4.6l-1 1.6v2.4h1.4v1H8v-1h1.4v-2.4l-1-1.6H5.6z" fill="#3c3f47" stroke="#8d939e" stroke-width="0.5"/><path d="M10.2 13.6L15.6 8.2" stroke="#8a6a32" stroke-width="1.4" stroke-linecap="round"/><rect x="13.6" y="6.6" width="4.6" height="2.6" rx="0.5" transform="rotate(45 15.9 7.9)" fill="#6b6f78"/><g fill="#ffb05c"><circle cx="8.6" cy="12.6" r="0.6"/><circle cx="7" cy="11" r="0.45"/><circle cx="9.9" cy="10.6" r="0.4"/><circle cx="6.4" cy="13.6" r="0.35"/></g><path d="M7.4 15.6h7.6" stroke="#ff8a3c" stroke-width="0.7"/></svg>',
    k_prison: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#24221e"/><rect x="7" y="8.6" width="10" height="7" fill="#0d0f12" stroke="#55585f" stroke-width="0.8"/><rect x="7.6" y="9.2" width="8.8" height="5.8" fill="#9fb2cc" opacity="0.3"/><path d="M9.5 8.6v7M12 8.6v7M14.5 8.6v7" stroke="#6b6e76" stroke-width="1"/><g fill="none" stroke="#9a9ca4" stroke-width="0.7"><ellipse cx="7.4" cy="17.4" rx="0.6" ry="0.9"/><ellipse cx="8.4" cy="18.6" rx="0.9" ry="0.55"/><ellipse cx="9.5" cy="19.7" rx="0.6" ry="0.9"/><circle cx="11.2" cy="20.4" r="1.2" stroke-width="1"/></g><path d="M14 18v3M15.1 18v3M16.2 18v3M17.3 18v3M13.6 20.6l4.2-2.2" stroke="#d8d0bc" stroke-width="0.6"/></svg>',
    k_junk: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#2c2216"/><path d="M5.6 13.4h12.8M5.6 18.4h12.8" stroke="#6a4a2a" stroke-width="1.1"/><rect x="6.4" y="9.6" width="1.5" height="3.6" fill="#8a2f2a"/><rect x="8" y="10.2" width="1.4" height="3" fill="#3d5f8c"/><rect x="9.5" y="9.4" width="1.6" height="3.8" fill="#5a7a3a"/><path d="M13 13.2v-2.2q0-.8.8-.8h1.4q.8 0 .8.8v2.2z" fill="#7aa6a0" opacity="0.9"/><rect x="13.6" y="9.4" width="1.8" height="0.9" fill="#a0784a"/><circle cx="17.4" cy="12.4" r="0.8" fill="#c08a4a"/><rect x="6.6" y="15.2" width="4" height="3" fill="#8a6a3a" stroke="#4a3418" stroke-width="0.4"/><path d="M12.6 18.2v-1.6l1-1.4h.8l1 1.4v1.6z" fill="#4a6a5a"/><g fill="#f2c450"><circle cx="16.6" cy="17.6" r="0.75"/><circle cx="17.6" cy="16.9" r="0.6"/></g><path d="M6.4 21.4l4-1M13 21.6l4.4-.8" stroke="#a0784a" stroke-width="1" stroke-linecap="round"/></svg>',
    k_gallery: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#3a1520"/><path d="M5 22.5h14v-2.2H5z" fill="#801020"/><path d="M5.6 21.4h12.8" stroke="#e8c05c" stroke-width="0.5" stroke-dasharray="1 1"/><rect x="7" y="8" width="10" height="11" fill="#c9a24e"/><rect x="8" y="9" width="8" height="9" fill="#1c1416"/><ellipse cx="12" cy="12.6" rx="1.9" ry="2.4" fill="#4a3a34"/><path d="M8.6 18v-1.8q3.4-2.4 6.8 0V18z" fill="#4a3a34"/><rect x="10.9" y="12.1" width="0.9" height="0.6" fill="#ffe9a8"/><rect x="12.3" y="12.1" width="0.9" height="0.6" fill="#ffe9a8"/></svg>',
    k_nursery: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="#4a4c55"/><path d="M2 22.5V11a10 9 0 0 1 20 0v11.5z" fill="none" stroke="#2a2b31" stroke-width="0.8"/><path d="M4.4 22.5V11.4a7.6 7 0 0 1 15.2 0v11.1z" fill="#33222c"/><rect x="6" y="15.6" width="4.4" height="4.4" fill="#e58aa8"/><path d="M8.2 16.8l-1 2.4M8.2 16.8l1 2.4M7.6 18.4h1.2" stroke="#fff" stroke-width="0.6"/><rect x="10.8" y="17.2" width="3.2" height="3.2" fill="#7fc6a4"/><rect x="8.3" y="12.6" width="3.2" height="3.2" fill="#f0c96a"/><circle cx="16.4" cy="20.6" r="0.8" fill="#8ea6e8"/><circle cx="17.8" cy="20.2" r="0.7" fill="#e58aa8"/><path d="M15.6 13.8v-5l3-1v5" fill="none" stroke="#f2bcd4" stroke-width="0.9"/><ellipse cx="14.9" cy="13.9" rx="1.1" ry="0.8" fill="#f2bcd4"/><ellipse cx="17.9" cy="12.9" rx="1.1" ry="0.8" fill="#f2bcd4"/></svg>',
    eyes: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="3" width="4" height="18" fill="#6b6178"/><rect x="7" y="7.5" width="15" height="9" rx="4.5" fill="#120e18"/><circle cx="11" cy="12" r="2.1" fill="#ffe066"/><circle cx="18" cy="12" r="2.1" fill="#ffe066"/></svg>',
    bones: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21L20 13M4 13l16 8" stroke="#e8e0d0" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="8" r="5.5" fill="#e8e0d0"/><circle cx="9.8" cy="7.6" r="1.5" fill="#1a1424"/><circle cx="14.2" cy="7.6" r="1.5" fill="#1a1424"/><rect x="10.3" y="11.5" width="3.4" height="2.2" fill="#e8e0d0"/></svg>',
    mirror: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="3" width="4" height="18" fill="#6b6178"/><ellipse cx="14.5" cy="12" rx="7" ry="9.5" fill="#8a7a5a"/><ellipse cx="14.5" cy="12" rx="5" ry="7.4" fill="#9fb4c8"/><path d="M11.5 8.5l2.2-2.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>',
    creak: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="13" height="18" fill="#6a4a2a" stroke="#3a2814"/><rect x="4" y="6" width="3" height="2.4" fill="#b9bccb"/><rect x="4" y="15.5" width="3" height="2.4" fill="#b9bccb"/><circle cx="14" cy="12" r="1.2" fill="#d9b46a"/><path d="M19.5 8q2.2 2 0 4M19.5 13.5q2.2 2 0 4" fill="none" stroke="#c3b2ff" stroke-width="1.4" stroke-linecap="round"/></svg>',
    coffin: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6l4 6-2 14H7L5 8z" fill="#5a3f2a" stroke="#2a1a10"/><path d="M12 6.5v10M9 9.5h6" stroke="#c9b48a" stroke-width="1.7"/></svg>',
    musicbox: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="12" width="14" height="9" fill="#7a3f5a"/><rect x="3" y="10" width="14" height="2.5" fill="#d9b46a"/><path d="M17 16.5h3.5v-3.5" fill="none" stroke="#d9b46a" stroke-width="1.6"/><circle cx="8" cy="7" r="1.7" fill="#e6d2ff"/><path d="M9.6 7V2.2h3.2" fill="none" stroke="#e6d2ff" stroke-width="1.3"/><circle cx="15" cy="6" r="1.4" fill="#e6d2ff" opacity="0.7"/><path d="M16.3 6V2.5" stroke="#e6d2ff" stroke-width="1.2" opacity="0.7"/></svg>',
    shade: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12.5" r="10.5" fill="rgba(60,40,90,0.45)"/><path d="M12 3q6.5 2 6 9.5l1 8.5H5l1-8.5q-0.5-7.5 6-9.5z" fill="#0f0a16"/><circle cx="10" cy="10" r="1.1" fill="#b9a4ff"/><circle cx="14" cy="10" r="1.1" fill="#b9a4ff"/></svg>',
    bats: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 10.5L8.5 8 6 9.5 2 6.5l1.5 4.5 3 1 2-1 3.5 3 3.5-3 2 1 3-1 1.5-4.5-4 3L15.5 8z" fill="#3b2f45" stroke="#8a7a9a" stroke-width="0.7" stroke-linejoin="round"/><path d="M15 17.5l-2-1.3-1.3 0.8-2-1.6 0.8 2.4 1.6 0.5 1-0.5 1.9 1.6 1.9-1.6 1 0.5 1.6-0.5 0.8-2.4-2 1.6-1.3-0.8z" fill="#3b2f45" stroke="#8a7a9a" stroke-width="0.6" stroke-linejoin="round" transform="translate(-1 0)"/><circle cx="11.3" cy="10.8" r="0.5" fill="#ff6b6b"/><circle cx="12.7" cy="10.8" r="0.5" fill="#ff6b6b"/></svg>',
    alarmplate: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="#695361" stroke="#e5bc7b" d="M1 14 12 9 23 14 12 21Z"/><path fill="#ffdb8d" d="M6 14q2-2 2-5a4 4 0 0 1 8 0q0 3 2 5Z"/><circle fill="#ff9e59" cx="12" cy="16" r="1.5"/></svg>',
    returngate: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="#b9c9dd" d="M4 5h3v13l-1.5 3L4 18zm6 0h4v14l-2 4-2-4zm7 0h3v13l-1.5 3-1.5-3z"/><path fill="#c3925e" d="M2 3h20v4H2zm1 10h18v2H3z"/><path fill="#ee5273" d="M12 1l5 5-5 6-5-6Z"/></svg>',
    bellkeeper: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="#96b673" d="M1 9l8 3 6-1 6-2-5 7-10 1z"/><path fill="#93455c" stroke="#efc68a" d="M7 2l9 5 2 5-6-2-7 3z"/><path fill="#f3c578" d="M11 20l2-4a4 4 0 0 1 8 0l2 4z"/><circle fill="#ffebba" cx="17" cy="21" r="1.4"/></svg>',
    tracker: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="#e1c59a" d="M4 9l6-6 7 3 2 5 5 2-2 4-9 1-3 5-7-8z"/><path fill="#553743" d="M9 5 4 6 1 16l4 4 4-4zM19 11l5 1-2 3-3-1z"/><circle fill="#14192c" cx="14" cy="9" r="2"/><circle fill="#8effe9" cx="14" cy="9" r="1"/></svg>',
    spikes: '<svg class="ic" viewBox="0 0 24 24" fill="#c9d1e3" aria-hidden="true"><path d="M3 20h18v2H3z"/><path d="M5 20l2.5-8 2.5 8zM9.5 20L12 7l2.5 13zM14 20l2.5-8 2.5 8z"/></svg>',
    web: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#dce4ff" stroke-width="1.4" aria-hidden="true"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/><path d="M12 7.5l3.2 1.3 1.3 3.2-1.3 3.2-3.2 1.3-3.2-1.3-1.3-3.2 1.3-3.2z"/></svg>',
    arrows: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="3" width="4" height="18" fill="#6b6178"/><path d="M6 12h13M15 8l4 4-4 4" fill="none" stroke="#d9dbe6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fire: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="3" width="4" height="18" fill="#6b6178"/><path d="M14 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 1 1 2 2 2 3 1-2 1-4 1-7z" fill="#ff9a3c"/></svg>',
    gate: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#b9bccb" stroke-width="2" aria-hidden="true"><path d="M6 4v16M10 4v16M14 4v16M18 4v16M4 9h16M4 15h16"/></svg>',
    powder: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="14" r="7" fill="#2b2b33" stroke="#77727f"/><path d="M15 8l3-3" stroke="#b08a5a" stroke-width="2"/><circle cx="19" cy="4" r="1.8" fill="#ff9a3c"/></svg>',
    mimic: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="9" width="18" height="11" rx="1" fill="#7a5a34"/><path d="M3 9h18l-2 3-2-3-2 3-2-3-2 3-2-3-2 3-2-3z" fill="#f1e7d3"/><circle cx="8" cy="5.5" r="1.6" fill="#ffe066"/><circle cx="16" cy="5.5" r="1.6" fill="#ffe066"/></svg>',
    goblin: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 9l5 2-1 3zM22 9l-5 2 1 3z" fill="#5fa84a"/><circle cx="12" cy="13" r="7" fill="#5fa84a"/><circle cx="9.5" cy="12" r="1.3" fill="#ffe066"/><circle cx="14.5" cy="12" r="1.3" fill="#ffe066"/></svg>',
    archer: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6l3 2M16 6l-3 2" stroke="#7fae4a" stroke-width="2"/><circle cx="10" cy="7.5" r="4" fill="#7fae4a"/><path d="M6.2 6.5a4 4 0 0 1 7.6 0z" fill="#5a4630"/><rect x="8" y="7" width="1.6" height="1.6" fill="#e8d24a"/><rect x="10.6" y="7" width="1.6" height="1.6" fill="#e8d24a"/><path d="M10 12v8M6 15h8" stroke="#5a7a3a" stroke-width="1.6"/><path d="M16 5a9 9 0 0 1 0 14" fill="none" stroke="#a0703a" stroke-width="1.8"/></svg>',
    ogre: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="9" fill="#7d8a5a"/><circle cx="9" cy="11" r="1.3" fill="#ff6b6b"/><circle cx="15" cy="11" r="1.3" fill="#ff6b6b"/><path d="M8 16l1.5 3 1-3zM16 16l-1.5 3-1-3z" fill="#f1e7d3"/></svg>',
    shaman: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7l1.5-5 1.5 5zM9.5 6l1.5-5 1.5 5zM13 7l1.5-5 1.5 5z" fill="#d94a4a"/><circle cx="11" cy="14" r="6" fill="#5fa84a"/><circle cx="9" cy="13" r="1.1" fill="#ffe066"/><circle cx="13" cy="13" r="1.1" fill="#ffe066"/><path d="M20 7v15" stroke="#8a5a2b" stroke-width="1.6"/><circle cx="20" cy="5.5" r="2.2" fill="#8be38f"/></svg>',
    trapdoor: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" fill="#3a2c22" stroke="#1e1610"/><path d="M12 4v16" stroke="#1e1610" stroke-width="1.5"/><rect x="5" y="11" width="2" height="2.5" fill="#8a8496"/><rect x="17" y="11" width="2" height="2.5" fill="#8a8496"/></svg>',
    cage: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#b9bccb" stroke-width="1.8" aria-hidden="true"><path d="M4 4h16M5 4v17M9.5 4v17M14.5 4v17M19 4v17M4 21h16"/></svg>',
    portrait: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="2" width="18" height="20" fill="#6a4a22"/><rect x="5.5" y="4.5" width="13" height="15" fill="#1e1a28"/><circle cx="9.5" cy="10" r="1.4" fill="#ffe066"/><circle cx="14.5" cy="10" r="1.4" fill="#ffe066"/><path d="M9 15q3 2 6 0" stroke="#7a6a9a" fill="none"/></svg>',
    spider: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 13L3 8M12 13L2 13M12 13l-8 6M12 13l9-5M12 13h10M12 13l8 6" stroke="#5a4a66" stroke-width="1.6"/><circle cx="12" cy="13" r="5" fill="#3b2f45"/><circle cx="10.5" cy="12" r="1" fill="#ff6b6b"/><circle cx="13.5" cy="12" r="1" fill="#ff6b6b"/></svg>',
    ghost: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V11a7 7 0 0 1 14 0v10l-2.3-2-2.3 2-2.4-2-2.3 2-2.4-2z" fill="#e1e8ff" opacity="0.85"/><circle cx="9.5" cy="11" r="1.5" fill="#1a1424"/><circle cx="14.5" cy="11" r="1.5" fill="#1a1424"/></svg>',
    dig: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="2" fill="#141519"/><rect x="6" y="6" width="12" height="12" fill="#43464c" stroke="#7c828b" stroke-dasharray="2 1.5"/><path d="M12 8.5v7M8.5 12h7" stroke="#f2b94b" stroke-width="2.2" stroke-linecap="round"/></svg>',
    tunnel: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="6" width="7" height="12" fill="#43464c"/><rect x="15.5" y="6" width="7" height="12" fill="#43464c"/><path d="M8.5 12h7" stroke="#7c828b" stroke-width="3"/><path d="M6 12h12M8 9.5L5.5 12 8 14.5M16 9.5l2.5 2.5-2.5 2.5" stroke="#f2b94b" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    expand: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="13" height="13" fill="#43464c" stroke="#7c828b"/><path d="M16 7h5v13h-5" fill="none" stroke="#f2b94b" stroke-width="1.6" stroke-dasharray="2 1.5"/><path d="M18.5 2.5v6M15.5 5.5h6" stroke="#f2b94b" stroke-width="2" stroke-linecap="round"/></svg>',
    crate: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" fill="#7a5a34" stroke="#4a3420" stroke-width="1.6"/><path d="M3.5 5l17 15M20.5 5l-17 15" stroke="#4a3420" stroke-width="1.6"/></svg>',
    demolish: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" fill="#43464c"/><path d="M6 20l3-6 3 3 3-5 3 8z" fill="#55505e"/><path d="M8 8l8 8M16 8l-8 8" stroke="#ff6b6b" stroke-width="2.2" stroke-linecap="round"/></svg>',
    loot: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="17" rx="8" ry="3.5" fill="#b07a24"/><circle cx="8.5" cy="14" r="3" fill="#f2b94b"/><circle cx="15" cy="13.5" r="3" fill="#f2b94b"/><circle cx="12" cy="10" r="3" fill="#ffd27a"/></svg>',
    loot2: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="rgba(110,180,255,0.22)"/><rect x="4" y="10" width="16" height="10" fill="#6a4a26" stroke="#3a2814"/><path d="M4 10q8-7 16 0z" fill="#7f5a2e" stroke="#3a2814"/><rect x="10.5" y="10" width="3" height="4" fill="#9fd0ff"/></svg>',
    rune: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21l1-16 7-2 2 18z" fill="#5b5868"/><path d="M11.5 7v10M11.5 10l3-2.5M11.5 13l3-2.5" stroke="#8cc8ff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>',
    altar: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="12" width="16" height="8" fill="#4a1f2a"/><rect x="3" y="10" width="18" height="2.5" fill="#7a2f3f"/><rect x="6" y="5" width="2" height="5" fill="#e8dcc0"/><rect x="16" y="5" width="2" height="5" fill="#e8dcc0"/><circle cx="7" cy="4" r="1.3" fill="#ffaa3c"/><circle cx="17" cy="4" r="1.3" fill="#ffaa3c"/></svg>',
    decoy: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h18v2H3z" fill="#c9d1e3"/><path d="M5 20l2.5-8 2.5 8zM9.5 20L12 7l2.5 13zM14 20l2.5-8 2.5 8z" fill="#c9d1e3"/><rect x="2" y="2" width="20" height="20" rx="3" fill="none" stroke="#ffa05a" stroke-width="1.5" stroke-dasharray="3 2"/></svg>',
    acid: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" fill="#4a3a2a"/><rect x="5" y="10" width="14" height="3" fill="#7fe05a"/><circle cx="9" cy="7" r="1.6" fill="#aaff78"/><circle cx="14" cy="5" r="1.2" fill="#aaff78"/><circle cx="12" cy="8" r="1" fill="#aaff78"/></svg>',
    veil: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="2" fill="#3b2a55"/><path d="M4 5q3 8 1 16h4q2-8-1-16zM10 5q3 8 1 16h4q2-8-1-16zM16 5q3 8 1 16h3V5z" fill="#5b3f8a"/></svg>',
    howl: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21Q4 9 11 3q7 2 7 18z" fill="#6e6a78"/><ellipse cx="11" cy="10" rx="1.8" ry="2.6" fill="#16131b"/><circle cx="13.6" cy="15" r="1.3" fill="#16131b"/><path d="M20 8q2 4 0 8M2.6 8q-1.6 4 0 8" fill="none" stroke="#73d6c6" stroke-width="1.4" stroke-linecap="round"/></svg>',
    shackles: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="10.5" y="3" width="3" height="18" fill="#3a3440"/><rect x="9.5" y="2.5" width="5" height="2" fill="#5a5262"/><g fill="none" stroke="#9a96a6" stroke-width="1.4"><ellipse cx="8" cy="9" rx="1.4" ry="0.9"/><ellipse cx="6.2" cy="11.4" rx="1.4" ry="0.9"/><ellipse cx="16" cy="9" rx="1.4" ry="0.9"/><ellipse cx="17.8" cy="11.4" rx="1.4" ry="0.9"/><circle cx="4.8" cy="15.6" r="2"/><circle cx="19.2" cy="15.6" r="2"/></g></svg>',
    fortify: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="15" fill="#6b6178"/><path d="M3 10h18M3 15h18M12 5v5M7.5 10v5M16.5 10v5M12 15v5" stroke="#2a2433" stroke-width="1.4"/></svg>',
    upgrade: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 7h-4v8H9v-8H5z" fill="#ffb35c"/><rect x="6" y="19" width="12" height="2" fill="#f2b94b"/></svg>',
    move: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#c3b2ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>',
    loot3: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.5" fill="rgba(255,140,60,0.3)"/><path d="M6 4h12q0 8-6 9-6-1-6-9z" fill="#ffb35c"/><rect x="11" y="13" width="2" height="4" fill="#ffb35c"/><rect x="8" y="17" width="8" height="2.5" rx="1" fill="#ffb35c"/><circle cx="12" cy="7.5" r="1.6" fill="#ff5a6a"/></svg>',
    lpotion: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="10" y="3" width="4" height="5" fill="#d9dbe6"/><rect x="9" y="2" width="6" height="2" fill="#8a5a2b"/><circle cx="12" cy="14" r="7" fill="rgba(220,230,255,0.85)"/><path d="M5.2 14a6.8 6.8 0 0 0 13.6 0z" fill="#5fd36a"/></svg>',
    lcursed: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="10" fill="#6a4a26" stroke="#3a2814"/><path d="M4 10q8-7 16 0z" fill="#7f5a2e" stroke="#3a2814"/><circle cx="12" cy="14.5" r="3" fill="#b48cff"/><rect x="1.5" y="1.5" width="21" height="21" rx="3" fill="none" stroke="#b48cff" stroke-width="1.4" stroke-dasharray="3 2"/></svg>',
    r_fog: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="2" fill="#233056"/><path d="M4 9q4-3 8 0t8 0M4 14q4-3 8 0t8 0M4 19q4-3 8 0t8 0" fill="none" stroke="#c9d3e8" stroke-width="1.8" stroke-linecap="round"/></svg>',
    r_swamp: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="2" fill="#2e3d1e"/><path d="M3 15q3-2 6 0t6 0 6 0" fill="none" stroke="#8fbf6a" stroke-width="1.8"/><circle cx="8" cy="9" r="1.8" fill="#a6d07a"/><circle cx="15" cy="7" r="1.2" fill="#a6d07a"/><circle cx="17" cy="11" r="0.9" fill="#a6d07a"/></svg>',
    r_grotto: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="2" fill="#26304f"/><path d="M9 12a3 3 0 0 1 6 0M6.5 12a5.5 5.5 0 0 1 11 0M4 12a8 8 0 0 1 16 0" fill="none" stroke="#9fb6ff" stroke-width="1.6"/><circle cx="12" cy="12" r="1.4" fill="#dce4ff"/></svg>',
    r_crypt: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="2" fill="#2a1d3a"/><path d="M8 20v-9a4 4 0 0 1 8 0v9z" fill="#55505e"/><path d="M12 12v5M10 14h4" stroke="#e1d6f2" stroke-width="1.6"/></svg>',
    r_haven: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="2" fill="#3a3220"/><circle cx="12" cy="11" r="6.5" fill="rgba(255,230,160,0.25)"/><path d="M12 6v10M8 10h8" stroke="#f3e2b0" stroke-width="2.2" stroke-linecap="round"/><path d="M7 19h10" stroke="#8a7a52" stroke-width="1.6"/></svg>',
    r_gears: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="2" fill="#33281a"/><circle cx="9.5" cy="10.5" r="4.2" fill="none" stroke="#d6a86a" stroke-width="2.4" stroke-dasharray="2 1.3"/><circle cx="9.5" cy="10.5" r="1.4" fill="#d6a86a"/><circle cx="16" cy="16" r="2.8" fill="none" stroke="#b8894f" stroke-width="2" stroke-dasharray="1.6 1.1"/></svg>',
    r_hush: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="2" fill="#1d2129"/><circle cx="12" cy="12" r="6" fill="none" stroke="#9aa6bb" stroke-width="1.6" stroke-dasharray="2 2"/><path d="M8 16l8-8" stroke="#9aa6bb" stroke-width="1.8" stroke-linecap="round"/></svg>',
    r_ice: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="2" fill="#1f3442"/><path d="M12 6v12M6.8 9l10.4 6M6.8 15l10.4-6" stroke="#bfe6ff" stroke-width="1.8" stroke-linecap="round"/><path d="M4 19l5-2" stroke="#e8f7ff" stroke-width="1.2" stroke-linecap="round"/></svg>',
    r_vault: '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3" width="20" height="18" rx="2" fill="#3a2e16"/><path d="M12 5l3 5-3 5-3-5z" fill="#ffd27a"/><circle cx="7" cy="17" r="2" fill="#f2b94b"/><circle cx="12" cy="18" r="2" fill="#f2b94b"/><circle cx="17" cy="17" r="2" fill="#f2b94b"/></svg>',
  };
  // 1.27: the words in the static HTML (p0b_body.html) in the current language. Some are never rewritten by the code (the
  // equation's Groza, Żyła and Esencja, the aria-labels, the crystal title); the rest only show until the first HUD update.
  try {
    const STATIC_TXT = [
      ['#h-wave', 'textContent', 'Fala 1', 'Wave 1'], ['#h-time', 'textContent', 'budowa', 'build'], ['#h-hlabel', 'textContent', 'serce', 'heart'],
      ['#h-cry', 'title', 'Kryształy w sercu', 'Crystals in your heart'], ['#h-pips', 'aria-label', 'Postęp runu', 'Run progress'],
      ['#h-hrow', 'aria-label', 'Serce: głód, Danina, poziom i Ofiara', 'Heart: Hunger, Tithe, level and Offering'],
      ['#h-hrow', 'title', 'Serce: stuknij, żeby zobaczyć głód, Nasycenie i Ofiarę', 'Heart: tap to see Hunger, Satiety and Offering'],
      ['#h-eq', 'aria-label', 'Skąd się bierze Esencja: Groza razy Chciwość razy Combo', 'Where Essence comes from: Dread times Greed times Combo'],
      ['#eq-g i', 'textContent', 'Groza', 'Dread'], ['#eq-c i', 'textContent', 'Chciwość', 'Greed'], ['#eq-k i', 'textContent', 'Combo', 'Combo'],
      ['#eq-r i', 'textContent', 'Żyła', 'Vein'], ['#eq-e i', 'textContent', 'Esencja', 'Essence'],
      ['#cv', 'aria-label', 'Mapa lochu', 'Dungeon map'], ['#tray-label', 'textContent', '▼ Budowa', '▼ Build'],
      ['#btn-settings', 'aria-label', 'Menu', 'Menu'], ['#btn-undo', 'aria-label', 'Cofnij', 'Undo'], ['#btn-action', 'textContent', 'Wypuść falę', 'Release wave'],
    ];
    STATIC_TXT.forEach(([sel, attr, pl, en]) => { const e = document.querySelector(sel); if (!e) return; if (attr === 'textContent') e.textContent = L(pl, en); else e.setAttribute(attr, L(pl, en)); });
  } catch (e) {}

  // Hand-drawn 64px cutouts. The cabinet and the tray use the same silhouettes.
  // Leave the two upper corners of a horizontal tray tile clear for cost and key.
  function ydMiniature(type) {
    const subject=ART.traySubjects[type];
    if(subject) return ydMiniature(subject);
    return ART.keep('cutout:' + type, () => {
      const P = ART.pic(64, 64, ART.hash(type)), {g, rect, poly, line, oval, path, ring, px} = P;
      const ink = '#100f19', slate = '#37384b', iron = '#72778b', steel = '#9bafbf', edge = '#e1e6e3',
        oak = '#6e4333', wood = '#ae7145', brass = '#bd8b4e', gold = '#e1b870', cream = '#fff1c7',
        red = '#b44335', orange = '#e0793c', mint = '#a4ce9f', lilac = '#b698db', blue = '#8ed6e0';
      function rivet(x, y, r = 2.4) {
        oval(x,y+.5,r+.5,r+.5,ink).oval(x,y,r,r,brass).oval(x-.4,y-.6,r*.62,r*.51,cream);
      }
      function gem(x,y,r,c) {
        poly([x-r,y,x,y-r*1.35,x+r,y,x,y+r*1.35],ink);
        poly([x-r*.82,y,x,y-r,x+r*.82,y,x,y+r],c);
        poly([x-r*.82,y,x,y-r,x,y+.2*r],edge);
        poly([x-r*.82,y,x,y+.2*r,x+r*.82,y,x,y+r],'#30224072');
      }
      function plate(x,y,w,h,top = iron,face = slate) {
        rect(x-1,y-1,w+2,h+2,ink).rect(x,y,w,h,face).rect(x,y,w,2,top).rect(x,y,1,h,top);
        rect(x+1,y+h-1,w-1,1,'#0e122654').rect(x+w-1,y+1,1,h-1,'#09071660');
      }
      function tooth(x,y,w,h) {
        poly([x-w-1,y,x,y-h-2,x+w+1,y,x,y+2],ink);
        poly([x-w,y,x,y-h,x+w,y,x,y+1],iron);
        poly([x-w,y,x,y-h,x-1,y],steel).poly([x-w,y,x,y-h,x-w*.45,y-h*.09],edge);
        poly([x+1,y-h*.64,x+w,y,x+1,y-1],'#4f5367');
      }
      function flame(x,y,k) {
        g.save(); g.translate(x,y); g.scale(k,k);
        poly([-7,0,-13,-10,-11,-24,-7,-17,-4,-27,-7,-41,3,-32,7,-19,10,-26,14,-13,12,-5,7,0],red);
        poly([-7,-1,-11,-12,-6,-8,-2,-18,-3,-30,4,-21,5,-12,10,-18,9,-7,4,0],orange);
        poly([-5,0,-7,-8,-3,-6,0,-18,4,-10,5,-4,2,0],gold);
        poly([-3,0,-1,-8,2,-1],cream);
        g.restore();
      }
      function skull(x,y,k) {
        g.save(); g.translate(x,y); g.scale(k,k);
        oval(0,-2,14,12,ink).oval(0,-2,13,11,'#aa8e73').oval(-2,-4,11,9,'#e1caa3');
        path([-10,-8,-6,-11,0,-12],cream,2);
        poly([-10,-2,11,-4,12,6,8,7,6,14,-7,14,-8,8,-11,7],ink);
        poly([-11,-5,10,-4,10,5,6,6,5,12,-6,12,-7,6,-10,6],'#d4ba91');
        poly([-10,-3,-2,0,-3,4,-8,4],slate);
        poly([10,-3,2,0,3,4,8,4],slate);
        poly([0,2,-2,7,2,7],ink);
        for(let i=-1;i<=1;i++) line(i*3,10,i*3,13,oak,1);
        line(1,-12,0,-8,oak).line(0,-8,3,-7,oak).line(3,-7,1,-5,oak);
        g.restore();
      }
      function eye(x,y,k,c) {
        g.save(); g.translate(x,y); g.scale(k,k);
        poly([-22,-1,-11,-9,0,-12,12,-8,22,0,10,9,-4,11,-14,7],ink);
        poly([-19,-1,-9,-7,0,-8,10,-6,19,0,10,6,-4,8,-12,5],cream);
        oval(0,0,9,9,ink).oval(0,0,8,8,c);
        poly([0,-8,3,-1,0,8,-3,0],ink);
        oval(-4,-3,2,2,cream);
        g.restore();
      }
      function masonry() {
        for (const x of [9,47]) for(let y=23; y<57; y+=9) plate(x,y,8,8,steel,iron);
        for(let i=-3;i<=3;i++) {
          g.save(); g.translate(32,26); g.rotate(i*.43);
          plate(-4,-22,8,11,edge,i%2?iron:steel);g.restore();
        }
      }
      function hatch(x,y,w,h) {
        plate(x,y,w,h,wood,oak);
        for(let i=1;i<4;i++) {
          const X=x+Math.round(i*w/4);
          rect(X-1,y+1,1,h-1,ink).rect(X,y+1,1,h-1,wood);
          rect(X+2,y+2+(i*19)%7,1,h*.3,'#46222b');
        }
        for(const Y of [y+3,y+h-9]) {
          plate(x-1,Y,w+2,6,steel,slate);
          rivet(x+3,Y+3,1.3); rivet(x+w-3,Y+3,1.3);
        }
      }
      function spark(x,y,s,c) {
        poly([x-s,y,x-1,y-1,x,y-s*1.5,x+1,y-1,x+s,y,x+1,y+1,x,y+s*1.5,x-1,y+1],c);
      }
      function coin(x,y,k) {
        oval(x,y+2,6*k,3*k,oak).oval(x,y,6*k,3*k,gold).oval(x,y,4*k,1.8*k,brass);
        line(x-5*k,y,x-2*k,y-2*k,cream,1.2);
      }
      switch (type) {
        case 'alarmplate':
          poly([3,28,32,12,61,28,61,39,32,55,3,39],ink);
          poly([4,28,32,13,60,28,32,45],gold);
          poly([4,28,32,44,32,53,4,38],iron);
          poly([32,44,60,28,60,38,32,53],slate);
          poly([8,28,32,16,56,28,32,41],slate);
          for(const d of [-1,1]){
            rivet(32+21*d,28,2.4);
            path([32+23*d,21,32+19*d,15,32+14*d,13],orange,2);
            path([32+27*d,18,32+24*d,13,32+19*d,10],gold,2);
            line(32+16*d,37,32+16*d,44,brass,2);
          }
          oval(32,34,4,4,ink).oval(32,35,3,2,orange);
          poly([19,33,23,29,25,20,29,17,35,17,39,20,41,29,45,33],ink);
          poly([21,32,25,28,26,21,30,18,34,18,38,21,39,28,43,32],gold);
          poly([32,19,37,21,39,29,35,29],brass);
          line(27,26,28,21,cream,2).line(23,31,41,31,cream,1);
          rivet(32,17);break;
        case 'returngate':
          for(const d of [-1,1]){
            const u=32+21*d;
            plate(u-4,10,8,44,steel,slate);
            for(const y of [12,25,46])plate(u-5,y,10,6,gold,brass);
          }
          for(let i=-1;i<=1;i++){
            const u=32+i*10,h=45-Math.abs(i)*4;
            plate(u-2,14,5,h-13,edge,steel);
            poly([u-4,h,u,h+10,u+4,h],edge);
          }
          plate(6,9,52,9,gold,brass);plate(14,32,36,5,steel,slate);
          for(const d of [-1,1]){
            rivet(32+d*20,13);
            poly([32,20,32+17*d,16,32+10*d,24,32+5*d,24,32,28],gold);
          }
          gem(32,18,10,'#ed4d6a');break;
        case 'spikes': case 'decoy':
          poly([3,40,18,31,60,37,60,49,46,57,3,51],ink);
          poly([5,40,18,33,58,37,46,45],iron);
          poly([5,41,46,46,46,55,5,50],slate);
          path([5,41,46,46,58,38],steel,1.8);
          for (const [x,y,h] of [[22,36,22],[37,37,30],[50,38,19],[15,41,20],[30,43,29],[43,44,21]]) {
            oval(x,y,6,2,ink); tooth(x,y-1,5,h);
          }
          for (const i of [0,1,2]) rivet(10+i*16,46+i*2,1.8);
          if(type==='decoy') { oval(44,40,12,12,ink); eye(44,40,.75,orange); }
          break;
        case 'web':
          for(let a=0;a<8;a++) {
            g.save(); g.translate(32,32); g.rotate(a*Math.PI/4+.13);
            line(0,0,27,0,slate,4).line(0,0,27,0,edge,2);
            for(const r of [9,16,24]) {
              const pts=[r,0,r*.75,r*.29,r*.707,r*.707];
              path(pts,slate,3.8).path(pts,r===16?edge:steel,1.8);
            }
            if(a%2===0) oval(24,-1,2,2,cream);
            g.restore();
          }
          gem(32,32,5,blue);
          break;
        case 'trapdoor':
          poly([5,38,22,19,58,24,44,47,5,43],ink);
          poly([5,42,44,46,58,23,58,31,44,54,5,49],slate);
          path([5,42,44,46,58,23],steel,3);
          poly([7,36,22,16,54,19,42,40],'#3e2e31').poly([15,40,26,20,53,24,42,43],ink);
          g.save();g.transform(1,.12,-.36,1,14,8);hatch(0,0,30,31);g.restore();
          path([25,34,25,29,30,30,30,35],gold,2);
          rivet(10,46,1.6);rivet(40,49,1.6);break;
        case 'cage': case 'gate':
          if(type==='gate') masonry();
          else {ring(32,9,5,5,gold,3); path([10,22,14,14,23,10,41,10,51,15,54,22],iron,4); }
          for(let i=-2;i<=2;i++) {
            const x=32+i*8,y=type==='gate'?42:54;
            rect(x-3,18,6,y-18,ink).rect(x-2,18,4,y-18,iron).rect(x-2,18,1.7,y-18,edge);
            if(type==='gate') poly([x-3,y,x,y+9,x+3,y],steel);
          }
          for(const y of type==='gate'?[17,32]:[16,49]){
            plate(11,y,42,6,steel,slate);
            for(const i of [0,1,2])rivet(16+16*i,y+3,1.7);
          }
          if(type==='cage'){plate(24,28,16,13,gold,brass);oval(32,33,2.4,2.4,ink);rect(31,33,2,6,ink);}
          break;
        case 'arrows':
          for (const [x,y,s] of [[7,8,.7],[22,9,.78],[8,23,1]]) {
            g.save(); g.translate(x,y); g.scale(s,s);
            poly([1,0,12,3,15,13,12,15,2,11],ink).poly([2,1,10,4,14,12,6,9],red);
            line(6,5,33,28,ink,6).line(6,5,33,28,wood,3).line(6,4,33,27,gold,1);
            poly([16,29,26,21,31,12,44,37],ink);
            poly([19,28,28,22,31,16,42,35],steel).poly([20,28,28,22,41,34],edge);
            poly([20,28,30,25,41,34],iron).line(20,21,24,17,cream,2);
            g.restore();
          }
          break;
        case 'fire': case 'k_forge':
          flame(33,50,1.04); flame(16,49,.55); flame(46,50,.6);
          for(const [x,y] of [[18,14],[44,11],[49,25]])spark(x,y,2,orange);
          plate(10,48,44,8,steel,slate);
          for(const x of [16,32,48])rivet(x,52,2);
          break;
        case 'eyes':
          eye(17,19,.65,orange);eye(47,17,.51,red);eye(32,39,1.24,orange);break;
        case 'portrait': case 'k_gallery':
          plate(12,6,40,52,gold,oak);plate(15,9,34,46,brass,ink);
          poly([18,53,19,44,28,38,36,37,45,43,47,53],red);
          poly([23,40,38,41,31,53],cream);skull(32,29,.84);
          poly([18,19,17,10,26,16,32,9,37,15,45,10,43,20],brass);
          line(19,19,43,19,gold,2);gem(32,16,3,red);
          for(const x of [14,50])for(const y of [8,56])rivet(x,y,2.6);
          break;
        case 'mirror':
          for(const x of [13,51]){path([x,47,x,19,x+(x<32?-4:4),16],gold,3);rivet(x,45);}
          oval(32,31,18,25,ink).ring(32,31,16,23,gold,3).oval(32,31,14,21,'#516481');
          poly([19,27,32,11,39,13,19,38],blue).poly([23,45,45,24,45,29,25,48],steel);
          path([39,14,30,26,34,32,25,43],ink,2).path([33,32,38,35,42,31],ink);
          eye(33,32,.45,lilac);gem(32,8,5,lilac);gem(32,54,4,lilac);break;
        case 'creak': case 'falsedoor':
          masonry(); hatch(17,21,22,34);rivet(36,38,2.1);
          if(type==='creak') {
            for(let i=1;i<4;i++)P.arc(42,34,4*i+.5,-.88,.75,cream,2);
          }else {
            poly([27,15,46,15,50,24,50,50,27,50],'#22192e');
            path([31,22,36,18,42,19,45,23,44,28,37,32,37,36],lilac,4);gem(37,43,3,edge);
          }break;
        case 'bones': case 'k_ossuary':
          for(const d of [-1,1]){
            const a=32+21*d,b=32-21*d;line(a,20,b,51,oak,7);line(a,19,b,50,gold,4);
            for(const [x,y] of [[a,19],[b,50]])oval(x-2,y+2,4,4,'#c7ae88').oval(x+2,y-2,4,4,cream);
          }
          skull(32,27,1.24);break;

        case 'coffin': case 'k_graveyard':
          g.translate(32,32);g.rotate(.26);
          poly([-10,-26,9,-26,18,-16,13,27,-11,27,-18,-16],ink);
          poly([-10,-26,7,-26,14,-16,8,24,-10,24,-16,-16],wood);
          poly([-8,-23,5,-23,11,-15,6,21,-8,21,-13,-15],oak);
          path([-10,-26,-16,-16,-10,24,8,24],gold,1.8);
          rect(-3,-20,4,30,gold).rect(-10,-13,18,4,gold);
          rect(-2,-20,1,29,cream).rect(-10,-13,18,1,cream);gem(-1,-11,3,red);
          plate(-11,15,20,5,steel,slate);rivet(-6,17,1.5);rivet(5,17,1.5);
          break;
        case 'powder':
          oval(32,49,16,7,slate);
          poly([16,21,48,21,51,35,48,52,16,52,13,35],oak);
          for(const x of [18,25,32,39,46])path([x,21,x+(x-32)*.18,35,x,51],wood,2);
          for(const y of [20,44]){plate(14,y,36,6,steel,slate);rivet(18,y+3,1.5);rivet(45,y+3,1.5);}
          oval(32,20,18,5,steel).oval(32,20,15,3,oak).oval(32,20,7,2,ink);
          path([32,19,30,12,35,7,43,9],gold,3);spark(44,10,6,orange);spark(44,10,3,cream);
          skull(32,35,.58);break;
        case 'mimic':
          plate(10,32,44,21,brass,oak);
          for(let x=14;x<51;x+=9)tooth(x,39,4,8);
          g.save();g.translate(6,17);g.rotate(-.16);
          plate(0,0,45,14,wood,oak);
          for(const x of [4,35])plate(x,-2,6,17,gold,brass);
          eye(23,7,.54,orange);
          for(let x=3;x<44;x+=8)poly([x,14,x+4,23,x+7,14],cream);g.restore();
          path([26,38,38,40,47,37,54,30,57,34],red,6);
          path([28,37,38,39,47,36],orange);
          plate(10,48,44,6,gold,brass);break;
        case 'musicbox': case 'k_nursery':
          plate(9,36,39,19,wood,oak);plate(8,33,40,6,gold,brass);
          plate(14,42,29,8,gold,ink);for(let x=16;x<=38;x+=5)rect(x,43,3,6,cream);
          path([48,45,54,45,54,40,60,40],brass,3);rivet(58,40);
          path([20,25,20,14,42,7,42,19],cream,4);line(22,18,41,12,cream,2);
          oval(15,26,7,4.7,gold);oval(37,21,7,4.7,gold);spark(51,19,4,lilac);break;
        case 'pendulum':
          g.translate(34,8);g.rotate(.22);plate(-3,-1,6,31,steel,iron);rivet(0,1,5);
          g.beginPath();g.arc(0,16,33,.52,Math.PI-.52);g.arc(0,24,22,Math.PI-.25,.25,true);
          g.closePath();g.fillStyle=steel;g.fill();g.strokeStyle=ink;g.lineWidth=1.5;g.stroke();
          P.arc(0,16,32,.58,Math.PI-.58,edge,2.4);P.arc(0,16,28,.8,Math.PI-.8,iron,2);
          gem(0,33,5,red);break;
        case 'snare': case 'bait':
          oval(32,39,27,15,ink).ring(32,39,24,12,iron,5).ring(32,37,25,12,edge,2);
          for(let i=-2;i<=2;i++) tooth(32+i*9,27+i*i,4,11);
          oval(32,37,14,6,brass).oval(32,36,12,5,gold);
          if(type==='bait') {
            for(let i=0;i<5;i++)coin(33,34-4*i,1.6);
            spark(39,14,5,cream);
          }
          for(let i=-2;i<=2;i++) tooth(32+i*9,51-i*i,4,12);
          for(const x of [9,55])rivet(x,37,3.8);break;
        case 'miasma': case 'flood': case 'oilslick':
          oval(32,46,26,9,ink).ring(32,46,24,8,steel,2.5);
          if(type==='oilslick'){
            poly([32,6,46,29,46,39,40,45,25,45,19,39,19,29],lilac);
            poly([32,9,45,31,43,39,38,43,26,43,21,38,21,30],ink);
            path([25,34,25,29,30,20],edge,2); path([35,40,41,37,41,33],iron,2);
          }else if(type==='miasma'){
            for(const [x,y,s] of [[15,29,8],[42,26,11],[27,21,13],[25,34,9],[39,35,8]])oval(x,y,s,s,'#669074');
            for(const [x,y,s] of [[15,27,6],[42,23,9],[28,19,11]])oval(x,y,s,s,mint);
            skull(30,26,.76);oval(47,11,3,3,mint);oval(18,43,3,2,mint);oval(8,18,2,2,mint);
          } else {
            for (const x of [11,23,34,45]) {
              const y= x===34?11:21;
              poly([x,46,x+2,29,x-4,y,x+7,y+7,x+12,44],'#518ab1');
              path([x+3,41,x+4,29,x-2,y],blue,3);
            }
            path([9,46,20,44,32,48,43,43,52,46],edge,2);
            for(const [x,y] of [[14,15],[24,10],[45,18],[52,30]])oval(x,y,2,3,blue);
          }
          break;
        case 'bolt':
          ring(32,31,18,18,'#536890',4).ring(32,31,22,22,steel);
          for(const x of [9,55])gem(x,31,4,blue);
          poly([34,4,47,4,34,24,49,24,19,61,28,36,13,36],blue);
          poly([35,5,41,5,27,28,42,28,24,51,31,33,19,33],edge);break;
        case 'bell':
          ring(32,10,6,6,gold,3);oval(32,49,7,8,wood);
          poly([6,47,15,35,18,20,26,12,38,12,46,20,49,35,58,47],oak);
          poly([9,44,16,34,19,21,26,12,33,12,41,20,43,34,51,44],brass);
          poly([15,40,20,34,22,20,26,14,31,14,28,22,26,35,23,40],gold);
          path([17,35,32,37,47,35],gold,2);plate(7,43,50,6,gold,wood);gem(32,24,4,red);break;
        case 'tar':
          ring(32,28,22,20,iron,3);
          oval(32,36,22,20,slate);oval(29,35,14,17,iron);oval(34,36,12,15,slate);
          oval(32,27,24,8,steel);oval(32,27,21,6,ink);
          for(const [x,y] of [[22,23],[32,20],[39,26]])oval(x,y,4,3,orange);
          path([18,30,26,32,39,31,48,29,50,41,54,48],red,5);
          path([20,29,33,31,47,28,50,41],orange,2);spark(42,16,3,gold);break;
        case 'loot':
          for(const [x,n] of [[38,8],[21,5],[45,3]])for(let i=0;i<n;i++) coin(x,49-i*4,1.68);
          spark(32,13,6,cream);spark(15,22,4,gold);break;
        case 'lpotion': case 'k_lab': case 'acid':
          {
            const c=type==='lpotion'?red:mint;
            oval(32,38,17,18,'#314361');ring(32,38,17,18,steel,3);plate(26,11,12,16,edge,'#45627d');
            oval(32,41,14,13,c);oval(32,32,13,4,c);oval(30,32,10,3,'#fff2c552');
            plate(27,6,10,9,wood,oak);plate(23,13,18,6,edge,steel);
            path([20,39,21,33,24,29],edge,2);oval(23,44,2,2,edge);
            if(type==='lpotion'){rect(30,35,5,14,cream);rect(26,39,13,5,cream);}
            else {oval(35,42,3,3,cream);oval(39,36,1.5,1.5,cream);}
          }break;
        case 'loot2': case 'loot3': case 'lcursed':
          {
            const c=type==='loot2'?blue:type==='loot3'?gold:lilac;
            hatch(9,22,46,29);
            for(const x of [13,45])plate(x,20,6,32,cream,brass);
            gem(32,36,9,c);spark(43,13,6,c);spark(20,15,4,cream);
            if(type==='lcursed')eye(32,35,.57,lilac);
            if(type==='loot3')poly([22,17,20,7,27,12,32,4,36,12,44,7,42,17],gold);
          }break;
        case 'crate':
          g.translate(31,32);g.rotate(-.08);
          hatch(-21,-18,42,38);
          for(const d of [-1,1]) {
            line(-16,14*d,16,-14*d,ink,8);
            line(-16,14*d,16,-14*d,wood,6);
            line(-17,14*d-2,15,-14*d-2,brass,2);
          }
          for(const x of [-16,16])for(const y of [-14,14])rivet(x,y);
          break;
        case 'rune': case 'howl':
          poly([16,54,13,16,24,6,43,9,49,21,49,54],ink);
          poly([17,53,14,16,25,7,43,10,46,22,47,53],iron);
          poly([16,16,25,7,42,10,34,16],steel);
          poly([34,16,42,10,46,22,47,53,38,53],slate);
          if(type==='rune') {
            path([26,44,26,19,36,25,19,34],ink,6);
            path([26,44,26,19,36,25,19,34],blue,3);
            spark(39,16,4,cream);
          } else {
            oval(26,35,6,11,ink).oval(40,39,3,6,ink);
            for(let i=0;i<2;i++)P.arc(32,32,21+i*6,-.6,.6,blue,2).arc(32,32,21+i*6,2.54,3.74,blue,2);
          }
          plate(12,50,40,5,steel,slate);break;
        case 'shackles':
          for(const d of [-1,1]){
            for(let i=0;i<4;i++)ring(32+d*4*i,15+i*6,3.5,5,i%2?steel:iron,2.6);
            ring(32+d*15,42,10,10,iron,6).ring(32+d*15,41,11,11,edge,2);
            rivet(32+d*19,33,3);
          }
          plate(26,8,12,10,gold,brass);break;
        case 'altar':
          plate(12,33,40,18,wood,'#652632');plate(8,27,48,7,gold,brass);
          plate(8,50,48,5,steel,slate);gem(32,41,5,gold);
          for(const x of [15,49]){rect(x-3,17,6,10,cream);flame(x,16,.29);}
          skull(32,22,.55);break;
        case 'veil':
          plate(8,8,48,5,gold,brass);
          for(const d of [-1,1]){
            g.save();g.translate(32,14);g.scale(d,1);
            poly([0,0,20,0,17,23,22,39,10,39,13,22,6,16],'#896dad');
            path([6,1,13,17,16,22,14,37],lilac,2);line(10,21,20,23,gold,4);
            g.restore();
          }
          eye(32,34,.5,lilac);break;
        case 'fortify':
          for(const x of [9,27,45])plate(x,12,11,14,edge,iron);
          for(let i=0;i<3;i++)for(let j=0;j<3;j++)plate(9+j*16-(i%2?4:0),25+i*10,15,9,steel,iron);
          poly([20,23,31,19,44,23,42,39,31,48,22,39],gold);
          poly([23,25,31,22,40,25,39,37,31,44,25,37],slate);
          gem(31,33,5,edge);break;
        case 'dig': case 'demolish':
          g.translate(34,24);g.rotate(.66);
          plate(-3,-8,6,47,gold,oak);
          if(type==='dig') {
            poly([-24,10,-16,-2,-6,-7,7,-7,17,-2,24,10,9,3,-8,3],steel);
            path([-23,8,-14,-2,-5,-5,6,-5,16,-1],edge,2);
          } else {
            plate(-19,-8,38,16,steel,iron);
            for(const x of [-18,11])plate(x,-10,7,20,edge,steel);
          }
          plate(-5,-9,10,16,gold,brass);rivet(0,-2);g.rotate(-.66);
          spark(-15,20,5,type==='dig'?gold:orange);
          break;
        case 'tunnel': case 'secret':
          masonry();
          if(type==='tunnel') {
            line(21,36,43,36,cream,5);path([35,28,44,36,35,44],cream,4);
          } else {
            for(const x of [18,32])for(let y=21;y<=48;y+=9)plate(x,y,13,8,steel,slate);
            eye(32,34,.88,lilac);
          }
          break;
        case 'upgrade':
          for(let i=0;i<2;i++) {
            const y=9+i*19;
            poly([11,y+17,32,y,53,y+17,53,y+29,32,y+13,11,y+29],i?brass:gold);
            path([11,y+17,32,y,53,y+17],i?gold:cream,2);
          }
          break;
        case 'move': case 'expand':
          for(let i=0;i<4;i++) {
            g.save();g.translate(32,32);g.rotate(Math.PI*.5*i+(type==='expand'?.785:0));
            const c=type==='expand'?gold:blue;
            rect(-2,-19,4,14,c);poly([0,-27,-9,-16,9,-16],c);
            g.restore();
          }
          gem(32,32,5,edge);
          break;
        case 'r_gears':
          for(const [x,y,r] of [[22,36,15],[46,19,9]]) {
            for(let i=0;i<8;i++){
              g.save();g.translate(x,y);g.rotate(i*.785);plate(-r*.21,-r*1.3,r*.42,9,gold,brass);g.restore();
            }
            ring(x,y,r*.7,r*.7,brass,r*.7).ring(x,y,r*.88,r*.88,gold,2).ring(x,y,r*.4,r*.4,cream,1);
          }
          break;
        case 'r_fog': case 'r_swamp':
          if(type==='r_swamp') {
            for(let i=0;i<3;i++){const x=17+i*13,y=16+(i%2)*7;
              path([x,47,x-1,y+10,x+1,y],mint,2);line(x,y-5,x,y+7,brass,5);
              poly([x,43,x+2,33,x+11,26],mint);
            }
          }
          for(let i=0;i<3;i++){
            const y=type==='r_fog'?20+i*11:41+i*6;
            path([8+i*2,y,23,y-3,36,y,54-i*3,y-3],type==='r_fog'?edge:mint,type==='r_fog'?5:3);
          }
          break;
        case 'r_grotto': case 'r_ice':
          for(const [x,a,k] of [[14,-.27,.64],[44,.42,.65],[30,.18,1]]){
            g.save();g.translate(x,54);g.scale(k,k);g.rotate(a);
            poly([0,0,-12,-30,-7,-47,7,-36,10,-3],type==='r_grotto'?lilac:blue);
            poly([0,0,-12,-30,-7,-47,-3,-33],edge);
            poly([0,0,-3,-33,7,-36,10,-3],type==='r_grotto'?'#66547d':'#5889ab');g.restore();
          }
          spark(44,14,5,cream);break;
        case 'r_hush':
          for(const r of [12,22])P.arc(20,33,r,-1,1,steel,4);
          line(13,52,49,11,ink,9);line(13,52,49,11,cream,4);
          break;
        case 'r_haven':
          plate(8,29,6,25,gold,brass);plate(8,41,48,13,gold,oak);
          rect(15,35,39,9,red).oval(21,35,9,5,cream);
          spark(36,18,8,gold);spark(20,16,4,cream);
          break;
        case 'r_crypt':
          masonry();skull(32,34,1);plate(17,49,30,7,steel,iron);break;
        case 'k_abyssgate':
          masonry();eye(32,32,.91,red);flame(33,50,.29);break;
        case 'k_armory':
          for(const d of [-1,1]) {
            g.save();g.translate(32,33);g.rotate(.72*d);
            poly([-5,8,-4,-23,0,-32,5,-21,5,7],steel);
            poly([-5,8,-4,-23,0,-32,0,8],edge);
            plate(-2,9,5,15,wood,oak);plate(-11,6,22,4,gold,brass);rivet(0,24,3);
            g.restore();
          }
          break;
        default: {
          // Existing prop art is shared with the cards. Recompose only its subject.
          if (MONSTERS[type] && typeof ydActor==='function') {
            ydActor(g,type,32,58,48,1,{seed:ART.hash(type),pose:'idle',t:.32,light:.97});
          } else {
            const draw=ART.EL[type]; if(!draw)return null;
            const post=[];P.after=f=>post.push(f);
            g.scale(1.65,1.65);draw(P,19,31);post.forEach(f=>f());
          }
        }
      }
      return P.c;
    });
  }
  function ydExhibit(g,type,x,y,size,clock=0) {
    const cutout=ydMiniature(type);
    if(!cutout)return false;
    g.save();g.translate(x,y);g.scale(size/64,size/64);
    g.imageSmoothingEnabled=false;
    g.drawImage(cutout,-32,-32);
    if(clock && !reduceMotion) {
      // A tiny moving highlight, kept inside the glass.
      const a=Math.sin(clock*1.65+ART.hash(type));
      if(a>.72) {
        g.globalAlpha*=(a-.72)*3.1;g.fillStyle='#ffedcd';
        g.fillRect(-15,-12,7,1);g.fillRect(-12,-16,1,9);
      }
    }
    g.restore();
    return true;
  }

