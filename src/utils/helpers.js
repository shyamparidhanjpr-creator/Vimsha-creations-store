export function renderStars(rating) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) stars.push('fas fa-star');
    else if (i - rating < 1) stars.push('fas fa-star-half-alt');
    else stars.push('far fa-star');
  }
  return stars;
}

export function getDiscount(price, oldPrice) {
  return Math.round((1 - price / oldPrice) * 100);
}
