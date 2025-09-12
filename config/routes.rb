Rails.application.routes.draw do
  root to: 'pages#home'

  # Степпер анкеты и финальная страница
  get 'survey/step/:step', to: 'steps#show', as: :survey_step
  get 'survey/final', to: 'steps#final', as: :survey_final
end
