# ícone do app: as mãos com a pedra acesa, tiradas da cena da praia e escurecidas em volta
# arte/icone.png tem 90x90 pontos; o aparelho mostra os 60 do meio. uso: python3 icone.py
from PIL import Image
i=Image.open('icone.png').convert('RGB');i.resize((720,720),0).save('../android/app/src/main/res/drawable-nodpi/icone_fundo.png',optimize=True)
