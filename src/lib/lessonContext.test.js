import {test, expect} from 'bun:test';
import {lessonContext} from '../../supabase/functions/_shared/lessonContext';
test('long classes retain enrollment and the latest question without image payloads',()=>{
 const history = Array.from({length:1000},(_,i)=>({id:String(i),role:i%2?'assistant':'user',parts:[{type:'text',text:`Lesson ${i} `+'example '.repeat(1600)+` question ${i}`},{type:'tool-generate_image',output:{dataUrl:'base64'}}]}));
 const result=lessonContext(history);
 expect(result[0].parts[0].text.startsWith('Lesson 0 ')).toBe(true);
 expect(result.at(-1).parts[0].text.endsWith('question 999')).toBe(true);
 expect(JSON.stringify(result)).not.toContain('base64');
 expect(JSON.stringify(result).length).toBeLessThan(110000);
});
