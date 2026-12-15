import json,re
J=lambda v: json.dumps(v,ensure_ascii=False)
SEL=json.loads(r"""{"miagao-valley": [["/images/creative/buildablock/1.png", 1080, 1080], ["/images/creative/buildablock/2_register now.png", 1080, 1920], ["/images/creative/buildablock/14.png", 1080, 1080], ["/images/creative/buildablock/15.png", 1080, 1080], ["/images/creative/buildablock/17.png", 1080, 1080], ["/images/creative/buildablock/1 (1).png", 1080, 1080], ["/images/creative/buildablock/1 (3).png", 1080, 1920], ["/images/creative/buildablock/4 (1).png", 1080, 1080], ["/images/creative/buildablock/7 (3).png", 1080, 1080], ["/images/creative/buildablock/5_Teaser 3 MV (Your Story).png", 1080, 1920], ["/images/creative/buildablock/3 (2).png", 1080, 1080], ["/images/creative/buildablock/2_targets (Twitter Header).png", 1500, 500]], "ride-in-jla": [["/images/creative/ridejla/1_Red and Black Car Rental Business Slideshow Video.png", 1080, 1080], ["/images/creative/ridejla/3_Carpooling.png", 1080, 1080], ["/images/creative/ridejla/7_Green Minimalist Easy Couple Traveling Instagram Post.png", 1080, 1080], ["/images/creative/ridejla/5.png", 1080, 1080], ["/images/creative/ridejla/5_Grey Illustrative Airport Transfer Chauffeur Service Instagram Post.png", 1080, 1080], ["/images/creative/ridejla/6_Bold Red Rent a Car Facebook Post.png", 940, 788], ["/images/creative/ridejla/7.png", 1080, 1080], ["/images/creative/ridejla/8.png", 1080, 1080], ["/images/creative/ridejla/8_Black Yellow Bold Modern Car Rental Service Promotion Instagram Post.png", 1080, 1080], ["/images/creative/ridejla/13.png", 1080, 1080], ["/images/creative/ridejla/10_Red and Black Car Rental Business Slideshow Video (Facebook Cover).png", 851, 315], ["/images/creative/ridejla/11_Grey Black Illustrative Car Rental Service Logo.png", 500, 500], ["/images/creative/stallion/6.png", 1080, 1080]], "stallion-car-rental": [["/images/creative/stallion/5 (1).png", 1080, 1080], ["/images/creative/stallion/2 (1).png", 1080, 1080], ["/images/creative/stallion/4 (1).png", 1080, 1080], ["/images/creative/stallion/1.png", 1080, 1080], ["/images/creative/stallion/3.png", 1080, 1080], ["/images/creative/stallion/9 (1).png", 1080, 1080], ["/images/creative/ridejla/8 (1).png", 1080, 1080]], "crafts-and-candles": [["/images/creative/candle/6_Pre Order.png", 1080, 1080], ["/images/creative/candle/8_new product.png", 1080, 1080], ["/images/creative/candle/22_Pastel Launching Soon Instagram Post.png", 1080, 1080], ["/images/creative/candle/24_Launching Soon Feminine Elegant Instagram Post.png", 1080, 1080], ["/images/creative/candle/10_Modern Phone Mockup Bubble Chat Q & A Instagram Post.png", 1080, 1080], ["/images/creative/candle/16_Guess the Product Quiz Instagram Post.png", 1080, 1080], ["/images/creative/candle/21_Last Day Call Giveaway Instagram Post.png", 1080, 1080], ["/images/creative/candle/27_Simple Watercolor Pop Up Message Instagram Post.png", 1080, 1080], ["/images/creative/candle/12_Brown Philippines National Heroes Day Social Media Post.png", 1080, 1080], ["/images/creative/candle/13_Modern Giveaway Coffee with Phone Freebie Contest Instagram Story.png", 1080, 1920], ["/images/creative/candle/20_Terracotta Abstract Giveaway Instagram Story.png", 1080, 1920], ["/images/creative/candle/5_Crafts and Candles Logo.png", 1080, 1080]]}""")
p='data/creative.ts';s=open(p).read()
meta={
 'miagao-valley':dict(title='Miagao Valley'),
 'ride-in-jla':dict(title='Ride in JLA',timeline='July 2025 – August 2025',goal='Fill carpool seats between Miagao and Iloilo, and get bookings for car rentals, airport transfers, and trips around Iloilo.'),
 'stallion-car-rental':dict(title='Stallion Car Rental Iloilo',timeline='July 2025 – September 2025',goal='Get bookings for carpool trips, car rentals, and Iloilo day tours, and share each month\'s carpool schedule.'),
 'crafts-and-candles':dict(title='Crafts & Candles',timeline='August 2021 – October 2021',goal='Build interest before a small candle shop\'s launch, then drive pre-orders and giveaway entries.'),
}
def kind(src,w,h):
    if 'logo' in src.lower(): return 'logo'
    if h>w*1.5: return 'story'
    if w>h*1.3: return 'banner'
    return 'post'
for slug,items in SEL.items():
    t=meta[slug]['title']
    a=s.index('slug: "%s"'%slug)
    m=s.index('media: [',a)
    e=s.index('\n    ],',m)
    n=len(items)
    lines=['media: [']
    for i,(src,w,h) in enumerate(items):
        lines.append('      { type: "image", src: %s, alt: %s, width: %d, height: %d },'%(J(src),J('%s %s, %d of %d'%(t,kind(src,w,h),i+1,n)),w,h))
    s=s[:m]+'\n'.join(lines)+s[e:]
    # header fields
    a=s.index('slug: "%s"'%slug); m=s.index('media: [',a)
    head=s[a:m]
    head=re.sub(r'title: "[^"]*"','title: %s'%J(t),head,count=1)
    head=re.sub(r'org: "[^"]*"','org: %s'%J(t),head,count=1)
    for k in ('timeline','goal'):
        if k in meta[slug]:
            if re.search(k+r': ',head): head=re.sub(k+r': "[^"]*",',k+': %s,'%J(meta[slug][k]),head,count=1)
            else: head=head.rstrip(' ')+'    %s: %s,\n    '%(k,J(meta[slug][k]))
    s=s[:a]+head+s[m:]
s=s.replace('    // [TODO] Confirm the brand name, your role, and the year.\n','')
s=s.replace('goal: "Promote an open source student community\'s events, including Build a Block 2024, a web development workshop and hackathon.",','goal: "Promote an open source student community\'s events: Build a Block 2024, a web development workshop and hackathon, and the Open Cup, a programming competition on HackerRank.",')
s=s.replace('alt: "GoodDeeds logo"','alt: "GoodDeeds logo, made for Jack Deeds\' personal portfolio site"')
open(p,'w').write(s)
print('ok')
