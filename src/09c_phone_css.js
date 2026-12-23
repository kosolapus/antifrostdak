/* ================= ТЕЛЕФОН: крупный текст, крупные цели, крупный дом =================
   Этот слой подключается последним. Правила: читаемый текст от 14px, всё нажимаемое от 44px,
   главный экран показывает только то, что нужно прямо сейчас. */
const PHONE_CSS=`
.icobtn{width:46px;height:46px;font-size:20px;border-radius:13px}
.btn{min-height:52px}
.btn.ghost{min-height:46px}
/* верх: день, погода, пауза; ниже пять чисел */
#hud{padding:7px 8px 7px;position:relative}
.hud-r1{gap:8px;margin-bottom:7px}
#dayBadge{font-size:16px;line-height:1.15;padding:4px 10px;border-radius:12px;min-height:46px;display:flex;flex-direction:column;justify-content:center}
#dayBadge small{font-size:14px;letter-spacing:0}
#weatherChip{min-height:46px;text-align:left;gap:9px;padding:0 4px}
#weatherChip b{font:22px/1 'Russo One',sans-serif}
#weatherChip .wt{font-size:14px;line-height:1.2;white-space:normal;color:var(--frost);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.hud-r2{gap:5px}
.chip{min-height:44px;font-size:17px;padding:4px 2px;gap:3px;border-radius:12px}
.chip .ci{font-size:16px}
.chip .delta{font-size:15px}
#wavestrip{min-height:34px;padding:4px 10px;font-size:15px}
#forecastLine{color:var(--text);text-align:center;overflow:visible;text-overflow:clip}
#waveProgress{height:12px}
#waveTimer{font-size:17px;min-width:44px}
#btnSpeed{min-width:52px;min-height:44px;margin:-6px 0;font-size:17px;border-radius:12px}
/* дом */
#housewrap{padding:4px 5px 64px}
#house{margin-left:0;margin-right:0;--ch:clamp(74px,21.5vw,94px)}
#spine{left:0;width:8px;z-index:5}
#house::before{width:8px}
.frow{flex-wrap:wrap;gap:0 3px;padding:0 9px 0}
.flabel,#house.zx .flabel{flex:0 0 100%;position:relative;left:auto;flex-direction:row;align-items:center;justify-content:flex-start;height:27px;padding:0 6px;gap:8px;border-radius:0;background:linear-gradient(#59627a,#3a4258 70%,#262c3c);border:none}
.flabel::after,.frow[data-f="1"] .flabel::after{content:'';position:absolute;inset:0 0 -10px;background:none;box-shadow:none;width:auto;height:auto;border:none}
.frow[data-f="1"] .flabel::before{display:none}
.flabel .fn{font-size:14px;line-height:19px;padding:0 7px;border-radius:5px}
.flabel .ftst{font-size:14px;line-height:19px}
.rbars{margin-left:auto;height:auto;background:none;padding:0;align-items:center;gap:4px;font-size:13px}
.rb,.rb i{border-radius:4px}
.rb{width:34px;height:8px;margin-right:4px}
.rb i{top:0;right:auto;height:100%;transition:width .4s}
.flabel .accbadge{position:static;font-size:19px;order:-1}
.cell{height:var(--ch)}
.cell .rm-svg{width:130%;left:-15%}
.cell .occ .psn{height:76%;bottom:7px;left:46%}
#house .cell .occ .lk{font-size:22px}
.cell .hico{font-size:24px;right:3px;bottom:8px}
.cell .trend{font-size:14px;left:4px;top:4px}
.cell .badges{font-size:18px;top:3px;right:3px;gap:2px}
.cell .badges .b{font-size:24px}
.cell .tsb{font-size:13px;line-height:17px;padding:0 4px;border-radius:5px}
.cell .mood{font-size:20px;top:24px;right:3px}
.cell .jb{font-size:17px;left:2px;bottom:9px;padding:3px 4px;border-radius:7px}
.cell .wbar{height:6px;left:4px;bottom:1px}
.rm-lamp::after{transform:scale(1.4)}
#house[style*="--cols:5"] .cell .rm-svg{width:160%;left:-30%}
#house.compact{--ch:46px}
#house.compact .flabel{height:20px}
#house.compact .flabel .fn{line-height:16px}
#house.compact .cell .hico{font-size:17px}
#house.compact .cell .jb{display:none}
#house.compact .cell .occ .psn{height:86%;bottom:6px}
#frontband{height:calc(var(--ch) + 30px)}
#basementRow{padding:9px 9px 8px;gap:3px}
.bcell{height:66px;font-size:14px;line-height:1.05;gap:3px;padding:0 2px}
.bcell .be{font-size:24px}
.bcell .accbadge{font-size:20px}
.ucell{aspect-ratio:1/.86}
.ucell .uppl{height:58%;bottom:9%;left:10%}
.ucell .utag{font-size:16px;padding:4px 6px;border-radius:8px}
.walker{width:44px;height:64px;margin-top:-22px}
#inspector{width:46px;height:68px}
#inspector b{font-size:19px;top:-22px}
#layerBtn{position:absolute;left:10px;bottom:10px;z-index:8;width:48px;height:48px;border-radius:14px;background:#101d33f0;border:1px solid var(--line);font-size:22px;box-shadow:0 4px 14px rgba(0,0,0,.45)}
#layerBtn:active{background:var(--panel2)}
#zoomCtl{border-radius:14px}
#zoomCtl button{width:50px;height:48px;font-size:25px}
#zoomCtl button+button{border-left:1px solid var(--line)}
/* низ */
#pulse{height:64px;padding:6px 8px}
#pulseInfo{flex:0 0 112px;font-size:16px;gap:5px;color:var(--text)}
#pulseBal{font-size:22px}
#navbar{padding:3px 4px 0;gap:2px}
#navbar button{flex:1 1 auto;font-size:14px;min-height:54px;padding:4px 3px 3px}
#navbar button i{font-size:24px}
#navbar button .nb{font-size:14px;min-width:20px;height:20px;line-height:20px;border-radius:10px;right:8%}
#dock{min-height:0;padding:7px 10px 9px;align-items:center;gap:8px}
#duckBox{flex:0 0 82px}
#boilerBox{flex:0 0 72px}
#boilerBox svg{width:66px}
#pressLabel{font-size:14px;white-space:nowrap}
body[data-gp="plan"] #boilerBox{display:none}
.visiting #boilerBox{display:none}
#dockBtns{gap:6px}
#dockBtns .btn{min-height:54px;padding:8px 10px}
#btnWave,#btnBreath{font-size:20px!important}
.dhint{font-size:15px;line-height:1.25}
.vbar{height:36px;font-size:15px;padding:0 9px}
/* листы */
#sheet{max-height:86dvh}
#sheet .grab{width:52px;height:5px}
#sheetBody{padding:6px 12px calc(18px + env(safe-area-inset-bottom))}
.sh-head .av{width:50px;height:50px}
.sh-head h3{font-size:19px}
.sh-head>div:nth-child(2){flex:1;min-width:0}
.sh-head p,.note,.crew .tr,.icard span,.upg .ui span,.choice span,.su-form small,.tsub{font-size:15px;line-height:1.4}
.sect,.su-sect,.t-collection h2{font-size:15px;letter-spacing:.05em}
.c-kicker,.t-kicker,#endBadge{letter-spacing:.1em}
.c-text{font-size:17px;line-height:1.5}
.choice{min-height:54px}.choice b{font-size:17px;line-height:1.25}
.tabs button{min-height:46px;font-size:16px;padding:6px 4px}
.sbar{font-size:15px}.sbar .sl{flex-basis:108px}.sbar .sv{flex-basis:78px}.sbar .st{height:13px}
.jobs{grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:6px}
.jobs button{min-height:46px;font-size:15px;color:var(--text);padding:6px 3px}
.crew .ch .ptr{width:60px;height:60px}
.crew b{font-size:18px}.crew .st{font-size:16px;gap:11px;flex-wrap:wrap}
.enbar{height:9px}
.igrid{grid-template-columns:1fr}
.icard{min-height:0;padding:11px 12px}.icard b{font-size:17px}.icard .ic{font-size:16px;margin-top:2px}
.hcard .hd{line-height:1.35}
.upg .btn,.mrow .btn,.qrow .btn,.tools .btn,.rowbtns .btn{min-height:46px;font-size:16px}
.mrow{font-size:16px;padding:9px 10px}
.qrow>div{font-size:15px}
.ttree{grid-template-columns:1fr}.ttree h4{font-size:16px;text-align:left;margin-top:8px}
.tnode{padding:10px 12px;font-size:15px;text-align:left}.tnode b{font-size:16px}.tnode span{font-size:15px}
.cmap button{width:52px;height:52px;margin:-26px 0 0 -26px}
.tseg button{min-height:56px}
.diffseg button{min-height:46px;padding:8px 9px;flex:1}
.invline{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 2px}
.invline span{flex:1 1 44px;min-width:0;text-align:center;font-size:16px;font-weight:700;color:var(--cream);background:#0c172a;border-radius:9px;padding:6px 1px;white-space:nowrap}
.invline .full{color:var(--amber)}.invline .low{color:var(--bad)}
.radiob{display:block;width:100%;text-align:left}
.toast{font-size:16px;padding:10px 15px}
#toasts{top:calc(152px + env(safe-area-inset-top))}
#cardModal{padding:12px}
#cardBox{padding:18px 15px calc(16px + env(safe-area-inset-bottom))}
#btnTank~.brh{display:none}
#saveDot{left:auto;right:3px;top:2px;bottom:auto;font-size:14px;z-index:3}
#sheet.show~#toasts{top:calc(6px + env(safe-area-inset-top))}
/* обогреватели: одна колонка, цена справа */
.hgrid{grid-template-columns:1fr}
.hcard{min-height:58px;display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center;padding:9px 12px}
.hcard .hn{font-size:17px}.hcard .hd{grid-column:1}
.hcard .hc{font-size:17px;margin:0;grid-column:2;grid-row:1/span 2}
.rowbtns .btn{min-width:46%}
.cmap .ln{position:absolute;left:50%;top:100%;transform:translate(-50%,1px);font-size:14px;line-height:1;font-weight:800;width:max-content;max-width:92px;text-align:center;color:#2e2415;background:#fff8e6e6;border-radius:6px;padding:2px 5px;pointer-events:none}
.cmap .ln.r{transform:translate(-68%,1px)}
#toasts .toast:nth-last-child(n+3){display:none}
/* меню и новая зима */
.t-tag{max-width:340px;font-size:16px}
.t-btns{width:min(340px,94%)}
.t-forms span{font-size:15px;padding:6px 10px}
.medal{flex-basis:120px}
.su-forms{grid-template-columns:1fr 1fr}
.su-form b{font-size:16px}
.su-chals{grid-template-columns:1fr}
.su-chal{min-height:52px}.su-chal b{font-size:16px}
.su-roll{min-height:44px;padding:6px 14px;font-size:15px}
.su-bg{flex-basis:178px;font-size:15px}.su-bg .ptr{width:72px;height:72px}
@media(max-height:700px){.cell{height:var(--ch)}.bcell{height:60px}#pulse{height:56px}#dock{padding:5px 10px 7px}}
`;
