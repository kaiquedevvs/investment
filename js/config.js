window.INV_SERVER="";
window.invApi=()=>{if(!window.INV_SERVER)throw Error("Servidor não configurado.");return window.INV_SERVER};
window.INV_AI={key:'',proxy:window.INV_SERVER?window.INV_SERVER+'/api/ai':''};
window.INV_DB={url:'https://nqvzdtzozjgtwuhlywrv.supabase.co',key:'sb_publishable_Y-nHVodnRpBtD-oZSdO0qw_O53Dqbmt'};