import React from 'react'
import styled from 'styled-components'
import { Link } from 'react-router-dom'

const Temp5Page = () => {
  return (
    <main>
      <Wrapper className='page section section-center'>
        <article>
          <h1>Info Jornada 1</h1>

          <div>
            <div className='center align-content'>
              <Link to='info-temporada-5'>
                <button className='btn space-around'>Info T5</button>
              </Link>
              <a
                href='https://docs.google.com/document/d/1Ke2XnHp1fUVNx5ykehunuPAZw5NqVEHq/edit?usp=sharing&ouid=101891344918082115048&rtpof=true&sd=true'
                target='_blank'
                rel='noreferrer'
              >
                <button className='btn space-around'>Handbook</button>
              </a>
              <a
                href='https://aoe2cm.net/preset/XQmqK'
                target='_blank'
                rel='noreferrer'
              >
                <button className='btn space-around'>Pick mapas</button>
              </a>
              <a
                href='https://www.aoe2cm.net/preset/ahTRl'
                target='_blank'
                rel='noreferrer'
              >
                <button className='btn space-around'>Pick civis</button>
              </a>
            </div>
          </div>

          <div className='title'>
            <h4>Divisiones y Calendario</h4>
            <div className='underline'></div>
          </div>
          <p>La Jornada 1 termina hoy 14/Septiembre a las 23:59</p>
          <p>La Jornada 2 termina el 21/Septiembre a las 23:59</p>
          <p>La Jornada 3 termina el 28/Septiembre a las 23:59</p>
          <div className='calendar'>
            <img
              src='https://alexocampos.github.io/liga-espanhola-aoe2-static/calendar/jornada_2.png'
              alt='jornada 1'
            />
          </div>
          <div className='calendar'>
            <img
              src='https://alexocampos.github.io/liga-espanhola-aoe2-static/calendar/jornada_3.png'
              alt='jornada 1'
            />
          </div>
          <p>
            La jornada 4 se publicará el próximo 21/Septiembre. Podéis consultar
            todo el calendario en <Link to='/info-temporada-5'>Info T5</Link>.
          </p>
        </article>

        <h1>Divisiones</h1>
        <p>
          Aquí tenéis el listado de todas las divisiones y los diferentes
          grupos. Dentro podéis consultar toda la información de las partidas.
        </p>
        <article>
          <div className='title'>
            <h4>1. Paladines</h4>
            <div className='underline'></div>
          </div>
          <div className='division-link'>
            <Link to='/season/5/group/16'>
              <button className='btn space-around'>Grupo único</button>
            </Link>
          </div>
        </article>
        <article>
          <div className='title'>
            <h4>2. Campeones</h4>
            <div className='underline'></div>
          </div>
          <div className='division-link'>
            <Link to='/season/5/group/17'>
              <button className='btn space-around'>Grupo 1</button>
            </Link>
            <Link to='/season/5/group/18'>
              <button className='btn space-around'>Grupo 2</button>
            </Link>
          </div>
        </article>
        <article>
          <div className='title'>
            <h4>3. Mandobles</h4>
            <div className='underline'></div>
          </div>
          <div className='division-link'>
            <Link to='/season/5/group/19'>
              <button className='btn space-around'>Grupo 1</button>
            </Link>
            <Link to='/season/5/group/20'>
              <button className='btn space-around'>Grupo 2</button>
            </Link>
          </div>
        </article>
        <article>
          <div className='title'>
            <h4>4. Espadas largas</h4>
            <div className='underline'></div>
          </div>
          <div className='division-link'>
            <Link to='/season/5/group/21'>
              <button className='btn space-around'>Grupo 1</button>
            </Link>
            <Link to='/season/5/group/22'>
              <button className='btn space-around'>Grupo 2</button>
            </Link>
          </div>
        </article>
        <article>
          <div className='title'>
            <h4>5. Hombres de Armas</h4>
            <div className='underline'></div>
          </div>
          <div className='division-link'>
            <Link to='/season/5/group/23'>
              <button className='btn space-around'>Grupo 1</button>
            </Link>
            <Link to='/season/5/group/24'>
              <button className='btn space-around'>Grupo 2</button>
            </Link>
          </div>
        </article>
        <article>
          <div className='title'>
            <h4>6. Alabarderos</h4>
            <div className='underline'></div>
          </div>
          <div className='division-link'>
            <Link to='/season/5/group/25'>
              <button className='btn space-around'>Grupo 1</button>
            </Link>
            <Link to='/season/5/group/26'>
              <button className='btn space-around'>Grupo 2</button>
            </Link>
            <Link to='/season/5/group/27'>
              <button className='btn space-around'>Grupo 3</button>
            </Link>
            <Link to='/season/5/group/28'>
              <button className='btn space-around'>Grupo 4</button>
            </Link>
          </div>
        </article>
        <article>
          <div className='title'>
            <h4>7. Milicias</h4>
            <div className='underline'></div>
          </div>
          <div className='division-link'>
            <Link to='/season/5/group/29'>
              <button className='btn space-around'>Grupo 1</button>
            </Link>
            <Link to='/season/5/group/30'>
              <button className='btn space-around'>Grupo 2</button>
            </Link>
            <Link to='/season/5/group/31'>
              <button className='btn space-around'>Grupo 3</button>
            </Link>
            <Link to='/season/5/group/32'>
              <button className='btn space-around'>Grupo 4</button>
            </Link>
          </div>
        </article>
        <article>
          <div className='title'>
            <h4>8. Piqueros</h4>
            <div className='underline'></div>
          </div>
          <div className='division-link'>
            <Link to='/season/5/group/33'>
              <button className='btn space-around'>Grupo 1</button>
            </Link>
            <Link to='/season/5/group/34'>
              <button className='btn space-around'>Grupo 2</button>
            </Link>
            <Link to='/season/5/group/35'>
              <button className='btn space-around'>Grupo 3</button>
            </Link>
            <Link to='/season/5/group/36'>
              <button className='btn space-around'>Grupo 4</button>
            </Link>
          </div>
        </article>
        <article>
          <div className='title'>
            <h4>9. Lanceros</h4>
            <div className='underline'></div>
          </div>
          <div className='division-link'>
            <Link to='/season/5/group/37'>
              <button className='btn space-around'>Grupo 1</button>
            </Link>
            <Link to='/season/5/group/38'>
              <button className='btn space-around'>Grupo 2</button>
            </Link>
          </div>
        </article>
      </Wrapper>
    </main>
  )
}

const Wrapper = styled.section`
  display: flex;
  flex-direction: column;

  .space-around {
    margin-left: 0.8rem;
    margin-right: 0.8rem;
    margin-top: 0.8rem;
  }

  .calendar {
    max-width: 100%;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    margin-bottom: 3rem;
    img {
      width: auto;
      height: fit-content;
      margin-right: 2rem;
      margin-top: 2rem;
    }
  }

  a {
    color: var(--clr-primary-light-4);
  }

  a:hover {
    color: var(--clr-primary-light-2);
  }

  article {
    margin-top: 3rem;
    margin-bottom: 3rem;
  }

  .infoBox {
    background-color: var(--clr-primary);
    padding: 2rem;
    margin-bottom: 2rem;

    a {
      color: var(--clr-black);
      font-weight: bold;
    }
  }

  ul {
    list-style-type: square;
    padding-left: 3rem;
  }

  .title {
    text-align: left;
    margin-bottom: 2rem;
  }

  .underline {
    margin-left: 0;
  }

  h1 {
    text-align: center;
    margin-bottom: 5rem;
    font-family: "True Lies", sans-serif;
    color: var(--clr-violet);
    text-shadow: -3px 0 var(--clr-grey-1), 0 3px var(--clr-grey-1),
      3px 0 var(--clr-grey-1), 0 -3px var(--clr-grey-1);
  }

  .highlightMessage {
    font-family: "True Lies", sans-serif;
    font-size: 1.5rem;
  }

  img {
    width: 100%;
  }

  .picks_explanation {
    height: 3rem;
    width: auto;
    margin-bottom: 0.8rem;
  }

  .align-content {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;

    * {
      margin-top: 0.8rem;
      margin-bottom: 0.8rem;
    }
  }
`
export default Temp5Page
