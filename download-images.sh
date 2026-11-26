#!/bin/sh
# Downloads the photos this site currently loads from www.glassfibre.in
# into images/site/ and points every page at the local copies.
# Run once from this folder before you replace the old website:  sh download-images.sh
set -e
cd "$(dirname "$0")"
mkdir -p images/site
for f in ab3.jpg bag-07.jpg banner.jpg history-4.jpg intro2.jpg l7.jpg l8.jpg lab1-new.jpg lab2-new.jpg lab3-new.jpg m1.jpg m2.jpg m3.jpg n2.jpg n3.jpg n4.jpg n6.jpg n7.jpg p1.png p2.png p3.png p4.png s5.jpg s6.jpg s7.jpg ; do
  echo "Downloading $f"
  curl -fsSL "https://www.glassfibre.in/img/$f" -o "images/site/$f"
done
perl -pi -e 's#https://www\.glassfibre\.in/img/#images/site/#g' *.html
echo "Done. All pages now use the local images in images/site/"
