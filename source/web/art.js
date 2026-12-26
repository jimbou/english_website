// One flat illustration per campaign. bg = field colour, fg = text on it.
const ART = {
'01': {bg:'#12425a', fg:'#fff', svg:`
<rect width="300" height="380" fill="#12425a"/><circle cx="226" cy="172" r="30" fill="#f7e7b4"/><circle cx="237" cy="164" r="26" fill="#12425a"/>
<g fill="#cfe3e6"><circle cx="40" cy="150" r="1.6"/><circle cx="92" cy="176" r="1.3"/><circle cx="150" cy="146" r="1.6"/><circle cx="276" cy="140" r="1.3"/></g>
<path d="M0 292H300V380H0Z" fill="#0b2c40"/>
<path d="M150 178h34v44h-34z" fill="#d8402f"/><path d="M150 190h34v9h-34z" fill="#fff"/><path d="M172 178h12v44h-12z" fill="#a82c1f"/>
<path d="M88 218H232V244H88Z" fill="#fff"/><path d="M66 240H252V266H66Z" fill="#eef3f2"/><path d="M200 218h32v26h-32zM218 240h34v26h-34z" fill="#c9d6d8"/>
<g fill="#ffd25e"><path d="M98 225h12v11H98zM118 225h12v11h-12zM138 225h12v11h-12zM158 225h12v11h-12zM178 225h12v11h-12z"/><circle cx="84" cy="253" r="5"/><circle cx="104" cy="253" r="5"/><circle cx="124" cy="253" r="5"/><circle cx="164" cy="253" r="5"/><circle cx="184" cy="253" r="5"/></g><circle cx="144" cy="253" r="5" fill="#0b2c40"/>
<path d="M24 264H274L252 304H58Q34 296 24 264Z" fill="#e9efee"/><path d="M36 284H263L252 304H58Q44 298 36 284Z" fill="#d8402f"/>
<path d="M0 302q25 -9 50 0t50 0t50 0t50 0t50 0t50 0V380H0Z" fill="#0e3850"/><path d="M0 330q25 -9 50 0t50 0t50 0t50 0t50 0t50 0V380H0Z" fill="#0b2c40"/>
<g stroke="#f7e7b4" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M206 318h40M214 340h24M200 360h50"/></g>`},
'02': {bg:'#ff9d7a', fg:'#3a1420', svg:`
<rect width="300" height="380" fill="#ff9d7a"/><circle cx="150" cy="236" r="50" fill="#ffd9a0"/>
<path d="M0 246H300V380H0Z" fill="#137c8b"/><path d="M104 246h92l16 134H88Z" fill="#2c97a3"/>
<path d="M-20 270L36 160L52 172L66 156L128 270Z" fill="#6a4a63"/><path d="M66 156L128 270H80L58 190Z" fill="#4c3349"/><path d="M36 160L52 172L66 156L76 174L58 184L44 178L27 178Z" fill="#fff"/>
<path d="M-20 270H140Q120 290 60 290T-20 284Z" fill="#e9c98f"/>
<path d="M172 272Q200 232 240 228T330 260V290H190Z" fill="#2f7a4c"/><path d="M168 272H330V292H200Q176 288 168 272Z" fill="#e9c98f"/>
<g fill="#1f5c39"><path d="M210 262l14-44 14 44zM240 256l16-54 16 54zM270 262l14-46 14 46z"/></g><g fill="#48a068"><path d="M210 262l14-44v44zM240 256l16-54v54zM270 262l14-46v46z"/></g>
<path d="M96 214V170" stroke="#3a1420" stroke-width="3"/><path d="M97 170h32l-8 10 8 10H97z" fill="#ffd23f"/><path d="M196 262V212" stroke="#3a1420" stroke-width="3"/><path d="M195 212h-32l8 10-8 10h32z" fill="#e23b4e"/>
<path d="M126 322h52l-10 18h-34z" fill="#7a3b1d"/><path d="M151 318V282l22 32z" fill="#fff"/><path d="M148 318V288l-14 26z" fill="#ffe7c9"/>
<g stroke="#7fd0d4" stroke-width="3" stroke-linecap="round"><path d="M30 320h34M226 330h40M60 354h26M196 360h30"/></g>`},
'03': {bg:'#0c8c8f', fg:'#fff', svg:`
<rect width="300" height="380" fill="#0c8c8f"/><path d="M120 0H210L300 300V380H20Z" fill="#2aa7a4"/>
<path d="M0 340H300V380H0Z" fill="#064b57"/>
<path d="M36 344V214Q36 150 100 150T164 214V344H146V216Q146 170 100 170T54 216V344Z" fill="#e6dcc0"/><path d="M146 344V216Q146 170 100 170V150Q164 150 164 214V344Z" fill="#c4b893"/>
<path d="M54 344V216Q54 170 100 170T146 216V344Z" fill="#075561"/>
<g><path d="M54 262h92v6H54zM54 304h92v6H54zM60 220h80v6H60z" fill="#c4b893"/><path d="M66 234h9v28h-9zM88 230h8v32h-8zM112 236h12v26h-12z" fill="#ff7a59"/><path d="M77 238h9v24h-9zM100 234h9v28h-9z" fill="#ffd25e"/><path d="M62 276h8v28h-8zM84 280h12v24H84zM118 274h9v30h-9z" fill="#ffd25e"/><path d="M72 278h9v26h-9zM100 276h8v28h-8z" fill="#fff"/><path d="M110 280h7v24h-7zM130 278h8v26h-8z" fill="#ff7a59"/><path d="M66 316h11v28H66zM98 318h9v26h-9z" fill="#ff7a59"/><path d="M80 314h8v30h-8zM116 316h12v28h-12z" fill="#fff"/></g>
<path d="M186 216q26-20 52 0l16-12v26l-16-10q-26 18-52-4z" fill="#ffd25e"/><circle cx="200" cy="215" r="2.6" fill="#064b57"/><path d="M212 262q18-14 36 0l11-9v19l-11-7q-18 12-36-3z" fill="#ff7a59"/><circle cx="222" cy="262" r="2" fill="#064b57"/>
<g fill="none" stroke="#fff" stroke-width="2.5"><circle cx="196" cy="180" r="7"/><circle cx="208" cy="158" r="4.5"/><circle cx="198" cy="144" r="3"/></g>
<path d="M200 344l14-22h48l14 22z" fill="#c4b893"/><g fill="none" stroke="#064b57" stroke-width="3" stroke-linecap="round"><path d="M222 329h12M228 329v11M246 328l7 12h-14z"/></g>
<path d="M280 344q-10-22 0-44t-2-46M18 344q10-24 0-48" stroke="#0a6a55" stroke-width="7" fill="none" stroke-linecap="round"/>`},
'04': {bg:'#f0523a', fg:'#fff', svg:`
<rect width="300" height="380" fill="#f0523a"/>
<path d="M-40 306L150 236L340 306L150 380Z" fill="#ffe2b8"/><path d="M-40 306L150 380L340 306V400H-40Z" fill="#a22b1b"/>
<g fill="#ffb977"><path d="M55 271l47-17 47 18-47 18zM149 272l47-18 48 17-47 19zM8 306l47-17 47 18-47 18zM102 307l47-17 48 17-48 18zM197 307l47-18 47 17-47 19zM55 342l47-17 47 18-47 18zM150 343l47-18 47 17-47 19z"/></g>
<path d="M150 150L214 180V250L150 284L86 250V180Z" fill="#fff"/><path d="M150 214L214 180V250L150 284Z" fill="#d9cfc4"/><path d="M150 214L86 180V250L150 284Z" fill="#f4eee7"/>
<g fill="#26140f"><ellipse cx="150" cy="182" rx="11" ry="6"/><ellipse cx="104" cy="208" rx="5" ry="8"/><ellipse cx="132" cy="252" rx="5" ry="8"/><ellipse cx="118" cy="230" rx="5" ry="8"/><ellipse cx="168" cy="224" rx="5" ry="8"/><ellipse cx="196" cy="210" rx="5" ry="8"/><ellipse cx="168" cy="256" rx="5" ry="8"/><ellipse cx="196" cy="240" rx="5" ry="8"/></g>
<path d="M34 300h50l-10 15H44z" fill="#1f6f8b"/><path d="M58 298v-30l20 26z" fill="#fff"/><path d="M222 318h50l-10 15h-30z" fill="#26140f"/><path d="M246 316v-30l20 26z" fill="#ffd25e"/>`},
'05': {bg:'#c9e3f3', fg:'#16314a', svg:`
<rect width="300" height="380" fill="#c9e3f3"/>
<path d="M0 290L60 200L96 240L160 158L214 232L250 196L300 250V380H0Z" fill="#9cc3dc"/>
<path d="M0 340L70 250L120 300L236 176L300 240V380H0Z" fill="#fff"/><path d="M236 176L300 240V380H214L250 290Z" fill="#dcebf4"/><path d="M70 250L120 300L96 340L60 300Z" fill="#dcebf4"/>
<path d="M-10 336L246 168" stroke="#16314a" stroke-width="3"/>
<path d="M226 160h52v28h-52z" fill="#7a4a2c"/><path d="M218 162l34-22 34 22z" fill="#16314a"/><path d="M236 168h12v12h-12zM256 168h12v12h-12z" fill="#ffd25e"/>
<path d="M118 252v26" stroke="#16314a" stroke-width="4"/><path d="M106 250l24-14" stroke="#16314a" stroke-width="7" stroke-linecap="round"/>
<rect x="82" y="276" width="74" height="54" rx="9" fill="#dc3327"/><path d="M130 276h17q9 0 9 9v36q0 9-9 9h-17z" fill="#ad2219"/><rect x="90" y="286" width="24" height="20" rx="3" fill="#bfe3f0"/><rect x="120" y="286" width="24" height="20" rx="3" fill="#bfe3f0"/><path d="M82 314h74" stroke="#fff" stroke-width="4"/>
<path d="M0 362q70-26 150-6t150-10V380H0Z" fill="#e9f3f9"/>
<g fill="#235a4a"><path d="M196 372l13-40 13 40zM226 374l15-50 15 50zM30 376l12-36 12 36z"/></g>
<g fill="#fff"><circle cx="40" cy="180" r="3"/><circle cx="96" cy="150" r="3"/><circle cx="180" cy="142" r="3"/><circle cx="60" cy="226" r="3"/><circle cx="190" cy="280" r="3"/></g>`},
'06': {bg:'#7c2145', fg:'#fff', svg:`
<rect width="300" height="380" fill="#7c2145"/><circle cx="150" cy="250" r="118" fill="#9b2f58"/>
<path d="M40 334H260V352H40Z" fill="#d99a4e"/><path d="M54 352H246V380H54Z" fill="#a86a2b"/>
<path d="M172 330q18 22 34 48h-26l-26-40z" fill="#1c8a5a"/><path d="M108 252Q104 190 152 184Q206 184 206 250Q206 318 150 336Q108 322 108 252Z" fill="#2fb673"/><path d="M164 236Q206 232 206 262Q202 316 158 330Q178 286 164 236Z" fill="#1c8a5a"/><path d="M172 262q22 0 30 14M168 284q20 0 26 12" stroke="#ffd23f" stroke-width="6" stroke-linecap="round" fill="none"/>
<path d="M112 226Q92 226 90 250Q96 262 108 256Q120 246 124 234Z" fill="#ffd23f"/><path d="M90 250Q96 262 108 256L104 246Z" fill="#d08a12"/>
<circle cx="134" cy="224" r="12" fill="#fff"/><circle cx="131" cy="225" r="5.5" fill="#1b1020"/>
<g fill="#f3ead9"><path d="M106 212Q104 164 152 162Q206 164 208 214L212 262Q198 272 188 262L186 214Q158 190 106 212Z"/></g><g fill="none" stroke="#c9b999" stroke-width="3"><path d="M118 196q30-20 66 4M120 182q32-16 66 6M192 224h16M192 240h17M192 254h18"/></g>
<path d="M130 334v-8M146 336v-8M162 334v-8" stroke="#ffd23f" stroke-width="5" stroke-linecap="round"/>
<path d="M212 316l30-14 7 15-30 14z" fill="#6b3f17"/><path d="M230 322l20 12" stroke="#6b3f17" stroke-width="6"/>`},
'07': {bg:'#232a63', fg:'#fff', svg:`
<rect width="300" height="380" fill="#232a63"/>
<g fill="none" stroke="#ff6d8d" stroke-width="7" stroke-linecap="round"><path d="M126 196a34 34 0 0 1 0-48M174 196a34 34 0 0 0 0-48"/><path d="M104 216a64 64 0 0 1 0-88M196 216a64 64 0 0 0 0-88" opacity=".75"/><path d="M82 236a94 94 0 0 1 0-128M218 236a94 94 0 0 0 0-128" opacity=".45"/></g>
<circle cx="150" cy="172" r="9" fill="#ffe27a"/>
<path d="M0 340Q80 296 160 318T300 306V380H0Z" fill="#151a42"/>
<g stroke="#e9ecff" stroke-width="4" fill="none" stroke-linejoin="round"><path d="M147 182L118 324M153 182L182 324M141 214h18M135 244h30M129 274h42M123 302h54M141 214l24 30M159 214l-24 30M135 244l36 30M165 244l-36 30M129 274l48 28M171 274l-48 28"/></g>
<path d="M196 290h70v44h-70z" fill="#c94b4b"/><path d="M248 290h18v44h-18z" fill="#97333a"/><path d="M188 292l43-28 43 28z" fill="#3b4287"/><path d="M208 302h18v16h-18z" fill="#ffe27a"/><path d="M236 304h14v30h-14z" fill="#3a1420"/><path d="M200 262h10v18h-10z" fill="#97333a"/>
<g fill="#e9ecff"><circle cx="30" cy="140" r="1.8"/><circle cx="54" cy="270" r="1.5"/><circle cx="270" cy="220" r="1.8"/><circle cx="262" cy="136" r="1.4"/><circle cx="24" cy="226" r="1.4"/></g>`},
'08': {bg:'#f0b429', fg:'#2d1c05', svg:`
<rect width="300" height="380" fill="#f0b429"/><path d="M0 344H300V380H0Z" fill="#8a4b12"/><path d="M90 0H210L286 344H14Z" fill="#f7cb5f"/>
<path d="M92 300H208V360H92Z" fill="#fff8e8"/><path d="M172 300h36v60h-36z" fill="#dccfb0"/><path d="M80 290H220V304H80Z" fill="#fff"/><path d="M172 290h48v14h-48z" fill="#e7dcc2"/>
<path d="M112 318h56v24h-56z" fill="#2d1c05"/><path d="M119 325h40M119 333h28" stroke="#fff8e8" stroke-width="2.6"/>
<path d="M108 262Q106 224 140 220Q150 206 146 188h22q2 20 -2 34Q196 224 204 200Q218 232 198 256Q186 274 156 274T108 262Z" fill="#b9622a"/><path d="M150 240Q176 222 194 238Q186 262 158 260Q148 254 150 240Z" fill="#8a4318"/><path d="M146 188h22l-4-7-5 4-4-6-4 6z" fill="#d8402f"/>
<path d="M140 272v18M164 272v18M132 290h16M156 290h16" stroke="#8a4318" stroke-width="4" stroke-linecap="round"/>
<path d="M92 290V214Q92 158 150 158T208 214V290Z" fill="#fff" opacity=".22"/><path d="M92 290V214Q92 158 150 158T208 214V290" fill="none" stroke="#fff" stroke-width="4"/><circle cx="150" cy="152" r="6" fill="#fff"/><path d="M106 252V216q0-30 24-40" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`},
'09': {bg:'#46b1e6', fg:'#08283a', svg:`
<rect width="300" height="380" fill="#46b1e6"/><path d="M0 330H300V380H0Z" fill="#fff"/><path d="M0 330H300V340H0Z" fill="#cfe6f2"/>
<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"><path d="M94 156q56-26 112 0M106 176q44-18 88 0M118 136q32-12 64 0"/></g>
<path d="M150 214L60 176L84 160L152 194Z" fill="#fff"/><path d="M150 214L240 196L226 176L148 194Z" fill="#ff7a1a"/><path d="M60 176L150 214L148 204L72 168Z" fill="#cfe6f2"/><path d="M240 196L150 214L150 205L233 186Z" fill="#c9560a"/>
<path d="M132 206H168L160 288H142Z" fill="#fff"/><path d="M152 206H168L160 288H152Z" fill="#cfe6f2"/><path d="M137 280h26v12h-26z" rx="3" fill="#08283a"/>
<path d="M30 330q0-28 26-28t26 28z" fill="#ffd23f"/><path d="M62 304q20 4 20 26H68q2-16-6-26z" fill="#d69a10"/><circle cx="56" cy="298" r="5" fill="#08283a"/><path d="M26 330h60v6H26z" fill="#d69a10"/>
<path d="M204 330V300h14v30zM226 330v-44h14v44zM248 330v-60h14v60z" fill="#08283a"/><g fill="#fff"><circle cx="211" cy="308" r="2.4"/><circle cx="211" cy="322" r="2.4"/><circle cx="233" cy="296" r="2.4"/><circle cx="233" cy="318" r="2.4"/><circle cx="255" cy="280" r="2.4"/><circle cx="255" cy="300" r="2.4"/><circle cx="255" cy="320" r="2.4"/></g>`},
'10': {bg:'#1f55b5', fg:'#fff', svg:`
<rect width="300" height="380" fill="#1f55b5"/><path d="M0 150Q80 110 150 144T300 120V146Q220 172 150 170T0 182Z" fill="#6fe3c4" opacity=".75"/><path d="M0 176Q90 150 160 172T300 158V170Q220 190 150 188T0 198Z" fill="#6fe3c4" opacity=".4"/>
<path d="M0 262Q60 244 130 252T300 240V380H0Z" fill="#dff0fb"/><path d="M0 300Q100 276 190 296T300 288V380H0Z" fill="#fff"/>
<path d="M186 254l10-54 22-16 16 24 8 46z" fill="#10204a"/><path d="M218 184l16 24 8 46h-18z" fill="#0a1531"/><path d="M252 250l8-40 16-10 18 52z" fill="#10204a"/>
<path d="M238 250q-20 18-50 26t-60 34-70 70h44q20-40 60-62t60-36 24-32z" fill="#b9d8ee"/>
<path d="M112 236h30v18h-30z" fill="#10204a"/><path d="M106 238l21-14 21 14z" fill="#fff"/><path d="M120 242h9v9h-9z" fill="#ffd23f"/>
<g transform="translate(70 300)"><path d="M0 26H58Q70 26 72 14" stroke="#7a3b1d" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M8 24V14M28 24V14M48 24V14" stroke="#7a3b1d" stroke-width="3"/><path d="M4-4h30v18H4z" fill="#e23b4e"/><path d="M36 2h20v12H36z" fill="#ffd23f"/><path d="M4 4h30" stroke="#fff" stroke-width="3"/></g>
<path d="M142 314l28-8" stroke="#10204a" stroke-width="2"/><g fill="#10204a"><path d="M168 300q4-8 14-7h22q4-10 12-10l3 5 8 4q0 6-9 6l-6 10v14h-5v-12h-20l-4 12h-5l2-15q-8-1-12-7z"/></g>`}
};
const pic = id => `<svg class="art" viewBox="0 0 300 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${ART[id].svg}</svg>`;
