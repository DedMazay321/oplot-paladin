import type {Run} from './game'

const copper=(z:number)=>Math.round(z*10000)
const fixed=(n:number)=>Math.round(n*100)/100
export function income(runs:Run[]){
 let money=0,fees=0,minutes=0
 for(const r of runs){
  money+=copper(r.loot)
  fees+=copper(r.cost)
  minutes+=r.minutes
 }
 const net=(money-fees)/10000
 return {count:runs.length,minutes,loot:money/10000,cost:fees/10000,net,rate:minutes?net*60/minutes:0}
}
export const hour=(n:number)=>n&&Math.abs(n)<.01?Math.round(n*10000)/10000:fixed(n)
