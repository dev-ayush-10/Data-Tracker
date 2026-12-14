function rec(i){
  if(i==0){
    return i;
  }
  if(i==1){
    return i;
  }

  return rec(i-1) + rec(i-2)
}


let i=0;
while(i!=10){
  console.log(rec(i));
  i++;
}



