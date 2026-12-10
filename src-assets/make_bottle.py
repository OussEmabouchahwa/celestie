# The supplied creme-bouclante cutout is almost fully transparent, so cut the bottle from the brand's lifestyle photo.
from PIL import Image, ImageDraw, ImageFilter
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
S = 4
pts = [(543,28),(548,21),(558,18.5),(595,17),(630,19),(645,23),(648.5,30),(648.5,57),(650,61),(650,79),(648.5,83),(648.5,135),
       (665,138),(681,145),(687.5,153),(688.5,166),(689,300),(690,500),(690.5,700),(689,764),(686,773),(678,782),(660,787),
       (643,790),(602,792.5),(560,788),(534,782),(515,777),(506,771),(502.5,757),(502,600),(502.5,400),(503.5,165),(506,151),
       (515,143),(530,138.5),(543,136)]
src = Image.open('../../assets/lifestyle/creme-bouclante-visuel.png').convert('RGBA')
m = Image.new('L', (src.width*S, src.height*S), 0)
ImageDraw.Draw(m).polygon([(x*S, y*S) for x, y in pts], fill=255)
src.putalpha(m.resize(src.size, Image.LANCZOS))
src.crop((500,15,693,795)).save('creme-bouclante_bottle.png')
