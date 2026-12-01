'use strict';
let guide;
let questionIndex = 0;
let correctAnswers = 0;
let chosenAnswer = null;

function answerQuestion(event, item) {
  if (chosenAnswer !== null) return;
  chosenAnswer = item.name;
  const question = guide[questionIndex];
  if (chosenAnswer === question.name) {
    correctAnswers += 1;
    d3.select('#quiz-feedback').text('Correct!');
  } else {
    d3.select('#quiz-feedback').text('It’s ' + question.label + '.');
  }
  d3.selectAll('#quiz-choices button')
    .property('disabled', true)
    .classed('correct-answer', d => d.name === question.name)
    .classed('wrong-answer', d => d.name === chosenAnswer && d.name !== question.name);
  d3.select('#quiz-next').property('disabled', false);
  d3.select('#quiz-next').node().focus();
}

function showQuestion() {
  chosenAnswer = null;
  const question = guide[questionIndex];
  const choices = [];
  const correctPosition = questionIndex % 3;
  let distractor = 0;
  for (let i = 0; i < 3; i++) {
    if (i === correctPosition) {
      choices.push(question);
    } else {
      distractor += 2;
      choices.push(guide[(questionIndex + distractor) % guide.length]);
    }
  }
  d3.select('#quiz-progress').text((questionIndex + 1) + ' / ' + guide.length);
  d3.select('#quiz-description').text(question.description);
  d3.select('#quiz-feedback').text('');
  d3.select('#quiz-choices').selectAll('button').data(choices).join('button')
    .attr('type', 'button').attr('class', 'quiz-choice')
    .property('disabled', false).text(d => d.label).on('click', answerQuestion);
  d3.select('#quiz-next').style('display', null).property('disabled', true)
    .text(questionIndex === guide.length - 1 ? 'See score' : 'Next →');
  d3.select('#quiz-restart').style('display', 'none');
}

function nextQuestion() {
  if (chosenAnswer === null) return;
  questionIndex += 1;
  if (questionIndex < guide.length) {
    showQuestion();
    d3.select('#quiz-choices button').node().focus();
  } else {
    d3.select('#quiz-progress').text('Quiz complete');
    d3.select('#quiz-description').text(correctAnswers + ' / ' + guide.length);
    d3.select('#quiz-choices').selectAll('button').remove();
    d3.select('#quiz-feedback').text('');
    d3.select('#quiz-next').style('display', 'none');
    d3.select('#quiz-restart').style('display', null);
    d3.select('#quiz-restart').node().focus();
  }
}

function restartQuiz() {
  questionIndex = 0;
  correctAnswers = 0;
  showQuestion();
}

function startQuiz(items) {
  guide = items;
  d3.select('#quiz-next').on('click', nextQuestion);
  d3.select('#quiz-restart').on('click', function () {
    restartQuiz();
    d3.select('#quiz-choices button').node().focus();
  });
  restartQuiz();
}

function showQuizError(error) {
  console.error(error);
  d3.select('#quiz-description').text('Quiz unavailable.');
}

if (window.DISORDER_GUIDE) {
  startQuiz(window.DISORDER_GUIDE);
} else {
  d3.json('data/disorders.json').then(startQuiz).catch(showQuizError);
}
