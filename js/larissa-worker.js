import {CreateMLCEngine} from '../vendor/webllm/webllm.mjs';
let engine;
self.onmessage = async ({data}) => {
  try {
    if(data.type === 'load') {
      engine = await CreateMLCEngine('Qwen2.5-0.5B-Instruct-q4f32_1-MLC', {
        initProgressCallback: report => self.postMessage({id:data.id, type:'progress', text:report.text})
      }, {context_window_size:2048});
      self.postMessage({id:data.id,type:'done'});
    } else if(data.type === 'chat') {
      const result = await engine.chat.completions.create({
        messages:data.messages, temperature:0, max_tokens:350,
        response_format:{type:'json_object',schema:JSON.stringify({type:'object',properties:{kind:{type:'string',enum:['message','transaction','goal','budget']},text:{type:'string'},description:{type:'string'},amount:{type:'number'},date:{type:'string'},type:{type:'string',enum:['expense','income']},pending:{type:'boolean'}},required:['kind','text','amount','description','date','type','pending'],additionalProperties:false})}
      });
      self.postMessage({id:data.id,type:'done',result:result.choices[0].message.content});
    }
  } catch(error) {
    self.postMessage({id:data.id,type:'error',error:String(error.message||error)});
  }
};
