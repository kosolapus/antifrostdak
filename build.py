"""Склеивает src/* в index.html. Запуск: python3 build.py [куда]"""
import glob,os,sys
root=os.path.dirname(os.path.abspath(__file__))
out=''.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(os.path.join(root,'src','*'))))
dst=sys.argv[1] if len(sys.argv)>1 else os.path.join(root,'index.html')
open(dst,'w',encoding='utf-8').write(out);print('built',len(out))
