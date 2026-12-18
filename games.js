// Keep the original trade save slots and the DOS launcher interface.
const Arcade={
 catalog:{TRADE:trade95},
 launch(id){if(id==='TRADE')return trade95.launch()},
 saved(id){return id==='TRADE'?trade95.saved():null},
 clear(){trade95.clear()}
}
